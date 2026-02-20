import fs from "fs";
import path from "path";
import { PATHS } from "./config";
import type {
  CronJob,
  MissionControlState,
  OpportunityEntry,
  DropQueue,
  ActivityEvent,
  HealthStatus,
  PipelineStage,
  PipelineOverview,
  TradeRecord,
  OpenPosition,
  TradingSnapshot,
  PortfolioData,
} from "./types";

function readJSON<T>(filePath: string): T | null {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function readJSONL<T>(filePath: string, limit = 500): T[] {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const lines = raw.trim().split("\n").slice(-limit);
    return lines.map((l) => JSON.parse(l) as T);
  } catch {
    return [];
  }
}

// ---- Individual readers ----

export function readCronJobs(): CronJob[] {
  const data = readJSON<{ version: number; jobs: CronJob[] }>(PATHS.cronJobs);
  return data?.jobs ?? [];
}

export function readMissionControlState(): MissionControlState | null {
  return readJSON<MissionControlState>(PATHS.missionControlState);
}

export function readOpportunityLog(limit = 200): OpportunityEntry[] {
  return readJSONL<OpportunityEntry>(PATHS.opportunityLog, limit);
}

export function readDropQueue(): DropQueue | null {
  return readJSON<DropQueue>(PATHS.dropQueue);
}

export function readGatewayErrors(limit = 50): string[] {
  try {
    const raw = fs.readFileSync(PATHS.gatewayErrorLog, "utf-8");
    return raw.trim().split("\n").slice(-limit);
  } catch {
    return [];
  }
}

export function readMemoryFiles(): { name: string; content: string; modified: number }[] {
  try {
    const files = fs.readdirSync(PATHS.memoryDir);
    return files
      .filter((f) => f.endsWith(".md") || f.endsWith(".json") || f.endsWith(".jsonl"))
      .map((f) => {
        const fullPath = path.join(PATHS.memoryDir, f);
        const stat = fs.statSync(fullPath);
        const content = fs.readFileSync(fullPath, "utf-8");
        return { name: f, content: content.slice(0, 5000), modified: stat.mtimeMs };
      })
      .sort((a, b) => b.modified - a.modified);
  } catch {
    return [];
  }
}

// ---- Composite readers for panels ----

export function buildActivityTimeline(): ActivityEvent[] {
  const events: ActivityEvent[] = [];

  // Cron job runs
  const jobs = readCronJobs();
  for (const job of jobs) {
    if (job.state.lastRunAtMs) {
      events.push({
        timestamp: new Date(job.state.lastRunAtMs).toISOString(),
        type: "cron",
        title: job.name,
        detail: `${job.state.lastStatus === "ok" ? "Completed" : "Failed"} in ${Math.round(job.state.lastDurationMs / 1000)}s`,
        severity: job.state.lastStatus === "ok" ? "info" : "error",
      });
    }
  }

  // Opportunity discoveries
  const opps = readOpportunityLog(50);
  for (const opp of opps) {
    events.push({
      timestamp: opp.ts,
      type: "opportunity",
      title: `${opp.decision_tag}: ${opp.subject}`,
      detail: `Scores: opp=${opp.scores.opportunity} truth=${opp.scores.truth} exec=${opp.scores.execution} risk=${opp.scores.risk}`,
      severity: opp.decision_tag === "REQUIRES_APPROVAL" ? "warning" : "info",
    });
  }

  // Mission control interactions
  const state = readMissionControlState();
  if (state?.interaction_states) {
    for (const [key, val] of Object.entries(state.interaction_states)) {
      events.push({
        timestamp: val.ts,
        type: "interaction",
        title: `Action: ${val.action}`,
        detail: val.summary,
        severity: "info",
      });
    }
  }

  // Sort newest first
  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return events.slice(0, 100);
}

export function buildPipelineStages(): PipelineStage[] {
  const opps = readOpportunityLog(400);
  const state = readMissionControlState();
  const dropQueue = readDropQueue();

  const stages: Record<string, PipelineStage> = {
    intake: { name: "Intake", count: 0, items: [] },
    enriched: { name: "Enriched", count: 0, items: [] },
    reviewed: { name: "Reviewed", count: 0, items: [] },
    approved: { name: "Approved", count: 0, items: [] },
    acted: { name: "Acted", count: 0, items: [] },
  };

  // Drop queue = intake
  if (dropQueue) {
    stages.intake.count = dropQueue.queue.length;
    stages.intake.items = dropQueue.queue.slice(0, 10).map((d) => ({
      id: d.id,
      subject: d.message_content.slice(0, 80),
      ts: d.enqueue_ts,
    }));
  }

  // Opportunity log entries by decision_tag
  for (const opp of opps) {
    if (opp.decision_tag === "MONITOR" || opp.decision_tag === "INVESTIGATE") {
      stages.enriched.count++;
      if (stages.enriched.items.length < 10)
        stages.enriched.items.push({ id: opp.id, subject: opp.subject, ts: opp.ts });
    }
    if (opp.decision_tag === "REQUIRES_APPROVAL") {
      stages.reviewed.count++;
      if (stages.reviewed.items.length < 10)
        stages.reviewed.items.push({ id: opp.id, subject: opp.subject, ts: opp.ts });
    }
  }

  // Approved items from state
  if (state?.opportunity_states) {
    for (const [key, val] of Object.entries(state.opportunity_states)) {
      if (val.status === "approved") {
        stages.approved.count++;
        if (stages.approved.items.length < 10) {
          const subject = key.split("|")[1] || key.split("|")[0];
          stages.approved.items.push({ id: key, subject, ts: val.updated_at });
        }
      }
    }
  }

  return Object.values(stages);
}

export function buildPipelineOverview(): PipelineOverview {
  const opps = readOpportunityLog(500);
  const state = readMissionControlState();
  const dropQueue = readDropQueue();

  // Sources
  const discovered = opps.filter((o) => o.mode === "discover").length;
  const queueDigest = opps.filter((o) => o.mode === "queue_digest").length;
  const curated = opps.filter((o) => o.lane === "curated").length;
  const dropQueueCount = dropQueue?.queue.length ?? 0;
  const oldestDrop = dropQueue?.queue.length
    ? dropQueue.queue.reduce((oldest, d) =>
        d.enqueue_ts < oldest ? d.enqueue_ts : oldest, dropQueue.queue[0].enqueue_ts)
    : null;

  // Triage breakdown
  const triage = { monitor: 0, investigate: 0, requiresApproval: 0, ignore: 0, total: opps.length };
  for (const opp of opps) {
    if (opp.decision_tag === "MONITOR") triage.monitor++;
    else if (opp.decision_tag === "INVESTIGATE") triage.investigate++;
    else if (opp.decision_tag === "REQUIRES_APPROVAL") triage.requiresApproval++;
    else if (opp.decision_tag === "IGNORE") triage.ignore++;
  }

  // Decisions
  let approved = 0;
  if (state?.opportunity_states) {
    for (const val of Object.values(state.opportunity_states)) {
      if (val.status === "approved") approved++;
    }
  }
  const pendingApproval = opps
    .filter((o) => o.decision_tag === "REQUIRES_APPROVAL")
    .filter((o) => {
      const stateEntry = state?.opportunity_states[o.id];
      return !stateEntry || stateEntry.status !== "approved";
    }).length;

  // Needs attention: REQUIRES_APPROVAL + INVESTIGATE, newest first
  const needsAttention = opps
    .filter((o) => o.decision_tag === "REQUIRES_APPROVAL" || o.decision_tag === "INVESTIGATE")
    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
    .slice(0, 10)
    .map((o) => ({
      id: o.id,
      subject: o.subject,
      ts: o.ts,
      tag: o.decision_tag,
      scores: o.scores,
      highStakes: o.high_stakes,
      lane: o.lane,
    }));

  // Auto-handled: MONITOR, newest first
  const autoHandled = opps
    .filter((o) => o.decision_tag === "MONITOR")
    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
    .slice(0, 5)
    .map((o) => ({
      id: o.id,
      subject: o.subject,
      ts: o.ts,
      tag: o.decision_tag,
      scores: o.scores,
      lane: o.lane,
    }));

  return {
    sources: {
      dropQueue: { count: dropQueueCount, oldestTs: oldestDrop },
      discovered,
      queueDigest,
      curated,
    },
    triage,
    decisions: { approved, pendingApproval },
    needsAttention,
    autoHandled,
  };
}

export function buildPortfolioData(): PortfolioData | null {
  const state = readMissionControlState();
  if (!state) return null;

  // Read paper trading state for positions and completed trades
  const ptState = readJSON<{
    positions: OpenPosition[];
    trades: TradeRecord[];
  }>(PATHS.paperTradingState);

  const positions = ptState?.positions ?? [];
  const trades = ptState?.trades ?? [];

  // Compute trade stats
  const wins = trades.filter((t) => t.pnl > 0);
  const losses = trades.filter((t) => t.pnl <= 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayTrades = trades.filter((t) => t.timestamp.startsWith(todayStr));

  const tradeStats = {
    total: trades.length,
    wins: wins.length,
    losses: losses.length,
    winRate: trades.length > 0 ? Math.round((wins.length / trades.length) * 1000) / 10 : 0,
    totalPnl: trades.reduce((s, t) => s + t.pnl, 0),
    avgWin: wins.length > 0 ? wins.reduce((s, t) => s + t.pnl, 0) / wins.length : 0,
    avgLoss: losses.length > 0 ? losses.reduce((s, t) => s + t.pnl, 0) / losses.length : 0,
    todayPnl: todayTrades.reduce((s, t) => s + t.pnl, 0),
    todayTrades: todayTrades.length,
  };

  // Read latest snapshot from trading log (last line)
  let snapshot: TradingSnapshot | null = null;
  try {
    const raw = fs.readFileSync(PATHS.paperTradingLog, "utf-8");
    const lines = raw.trim().split("\n");
    const lastLine = lines[lines.length - 1];
    if (lastLine) {
      const parsed = JSON.parse(lastLine);
      snapshot = {
        price: parsed.price,
        action: parsed.action,
        reason: parsed.reason,
        positions: parsed.positions,
        total_pnl: parsed.total_pnl,
        daily_pnl: parsed.daily_pnl,
        daily_trades: parsed.daily_trades,
        features: parsed.features,
        risk_metrics: parsed.risk_metrics,
      };
    }
  } catch {
    // ignore
  }

  return {
    lastPrice: state.last_price,
    lastPriceTimestamp: state.last_price_timestamp,
    botPaused: state.bot_paused,
    killSwitch: state.kill_switch,
    dashboardVersion: state.dashboard_version,
    positions,
    trades: trades.slice(-10).reverse(), // last 10, newest first
    tradeStats,
    snapshot,
  };
}

export async function checkHealth(): Promise<HealthStatus> {
  // Check Ollama
  let ollamaUp = false;
  let ollamaModels: string[] = [];
  try {
    const res = await fetch("http://127.0.0.1:11434/api/tags", { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      ollamaUp = true;
      const data = await res.json();
      ollamaModels = (data.models || []).map((m: { name: string }) => m.name);
    }
  } catch {
    ollamaUp = false;
  }

  // Cron job health
  const jobs = readCronJobs();
  const enabledJobs = jobs.filter((j) => j.enabled);
  const erroredJobs = enabledJobs.filter((j) => j.state.lastStatus === "error");

  // Recent gateway errors — read recent lines, deduplicate by error type
  const gwLines = readGatewayErrors(2000);
  const oneHourAgo = Date.now() - 3600000;
  let recentLines = 0;
  let recentWarnings = 0;
  const errorBuckets: Record<string, number> = {};
  for (const line of gwLines) {
    const tsMatch = line.match(/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})/);
    if (!tsMatch) continue;
    const lineTime = new Date(tsMatch[1] + "Z").getTime(); // Log timestamps are UTC
    if (lineTime <= oneHourAgo) continue;
    recentLines++;
    // Extract the error= value if present
    const errMatch = line.match(/error="([^"]+)"/);
    if (errMatch) {
      // Normalize: strip variable parts like durations, session IDs
      let key = errMatch[1]
        .replace(/durationMs=\d+/g, "")
        .replace(/lane=\S+/g, "")
        .replace(/\s+/g, " ")
        .trim();
      // Shorten to first meaningful phrase
      if (key.includes("rate limit")) key = "API rate limit reached";
      else if (key.includes("timed out")) key = "LLM request timed out";
      else if (key.includes("API key")) key = "Invalid API key configured";
      else if (key.length > 60) key = key.slice(0, 60) + "...";
      errorBuckets[key] = (errorBuckets[key] || 0) + 1;
    } else {
      recentWarnings++;
    }
  }
  const totalErrors = Object.values(errorBuckets).reduce((a, b) => a + b, 0);
  // Sort buckets by count descending
  const errorTypes = Object.entries(errorBuckets)
    .sort((a, b) => b[1] - a[1])
    .map(([message, count]) => ({ message, count }));

  return {
    ollama: { up: ollamaUp, models: ollamaModels },
    cronJobs: {
      total: jobs.length,
      enabled: enabledJobs.length,
      errored: erroredJobs.length,
      lastErrors: erroredJobs.map((j) => ({ name: j.name, error: j.state.lastError || "unknown" })),
    },
    gateway: { recentErrors: totalErrors, recentWarnings, errorTypes },
  };
}
