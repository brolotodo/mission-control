// ---- Cron Jobs ----
export interface CronSchedule {
  kind: "cron" | "every" | "at";
  expr?: string;
  tz?: string;
  everyMs?: number;
  anchorMs?: number;
  at?: string;
}

export interface CronJobState {
  nextRunAtMs: number;
  lastRunAtMs: number;
  lastStatus: "ok" | "error";
  lastDurationMs: number;
  consecutiveErrors: number;
  lastError?: string;
}

export interface CronJob {
  id: string;
  agentId: string;
  name: string;
  enabled: boolean;
  createdAtMs: number;
  updatedAtMs: number;
  schedule: CronSchedule;
  sessionTarget: "isolated" | "main";
  wakeMode: "now" | "next-heartbeat";
  payload: {
    kind: "agentTurn" | "systemEvent";
    message?: string;
    model?: string;
    timeoutSeconds?: number;
    text?: string;
  };
  delivery: {
    mode: "announce" | "none";
    channel?: string;
    to?: string;
    bestEffort?: boolean;
  };
  state: CronJobState;
  notify?: boolean;
  deleteAfterRun?: boolean;
}

// ---- Mission Control State ----
export interface OpportunityState {
  status: string;
  updated_at: string;
  summary: string;
}

export interface MissionControlState {
  channel_id: string;
  last_price: number;
  last_price_timestamp: string;
  last_update_timestamp: string;
  bot_paused: boolean;
  kill_switch: boolean;
  dashboard_version: string;
  opportunity_states: Record<string, OpportunityState>;
  opportunity_channel_id: string;
  opportunity_last_update_timestamp: string;
  interaction_states: Record<string, {
    ts: string;
    action: string;
    candidate_id: string;
    summary: string;
  }>;
}

// ---- Opportunity Log ----
export interface OpportunityEntry {
  ts: string;
  mode: string;
  id: string;
  lane: string;
  task_type: string;
  subject: string;
  source: string;
  route: string;
  high_stakes: boolean;
  scores: {
    opportunity: number;
    truth: number;
    execution: number;
    risk: number;
  };
  decision_tag: "REQUIRES_APPROVAL" | "INVESTIGATE" | "MONITOR" | "IGNORE";
  expiry_hours: number | null;
  urgency: boolean;
  generated_at: string;
}

// ---- Drop Queue ----
export interface DropQueueItem {
  id: string;
  message_id: string;
  url: string;
  posted_at: string;
  enqueue_ts: string;
  ingest_mode: string;
  posted_by: string;
  message_content: string;
  channel_id: string;
}

export interface DropQueue {
  queue: DropQueueItem[];
  last_processed: string;
  metadata: {
    total_queued: number;
    total_processed: number;
  };
}

// ---- Portfolio / Trading ----
export interface TradeRecord {
  timestamp: string;
  side: "SELL" | "COVER" | "BUY" | "SHORT";
  price: number;
  size: number;
  reason: string;
  pnl: number;
  gross_pnl?: number;
  fee?: number;
  net_pnl?: number;
  strategy: string;
}

export interface OpenPosition {
  id: string;
  side: "LONG" | "SHORT";
  size_usd: number;
  entry: number;
  strategy: string;
  opened_at: string;
  take_profit_pct: number;
  stop_loss_pct: number;
  high_since_entry: number;
}

export interface TradingSnapshot {
  price: number;
  action: string;
  reason: string;
  positions: number;
  total_pnl: number;
  daily_pnl: number;
  daily_trades: number;
  features: {
    regime: string;
    z_score: number;
    momentum_pct: number;
    volatility_pct: number;
    sma_20: number;
    price_above_sma20: boolean;
  };
  risk_metrics: {
    sharpe_ratio: number;
    profit_factor: number;
    fee_adjusted_expectancy: number;
    max_drawdown_pct: number;
  };
}

export interface PortfolioData {
  lastPrice: number;
  lastPriceTimestamp: string;
  botPaused: boolean;
  killSwitch: boolean;
  dashboardVersion: string;
  // Open positions
  positions: OpenPosition[];
  // Completed trades
  trades: TradeRecord[];
  tradeStats: {
    total: number;
    wins: number;
    losses: number;
    winRate: number;
    totalPnl: number;
    avgWin: number;
    avgLoss: number;
    todayPnl: number;
    todayTrades: number;
  };
  // Live snapshot from trading log
  snapshot: TradingSnapshot | null;
}

// ---- Dashboard Panel Data ----
export interface ActivityEvent {
  timestamp: string;
  type: "cron" | "trade" | "opportunity" | "alert" | "system" | "interaction";
  title: string;
  detail: string;
  severity: "info" | "warning" | "error" | "success";
}

export interface HealthStatus {
  ollama: { up: boolean; models: string[] };
  cronJobs: { total: number; enabled: number; errored: number; lastErrors: { name: string; error: string }[] };
  gateway: { recentErrors: number; recentWarnings: number; errorTypes: { message: string; count: number }[] };
}

export interface PipelineStage {
  name: string;
  count: number;
  items: { id: string; subject: string; ts: string }[];
}

// ---- Pipeline Overview (redesigned) ----
export interface PipelineOverview {
  // Where items come from
  sources: {
    dropQueue: { count: number; oldestTs: string | null };
    discovered: number;
    queueDigest: number;
    curated: number;
  };
  // How the system classified them
  triage: {
    monitor: number;
    investigate: number;
    requiresApproval: number;
    ignore: number;
    total: number;
  };
  // What you've acted on
  decisions: {
    approved: number;
    pendingApproval: number;
  };
  // Recent items needing attention
  needsAttention: {
    id: string;
    subject: string;
    ts: string;
    tag: string;
    scores: { opportunity: number; truth: number; execution: number; risk: number };
    highStakes: boolean;
    lane: string;
  }[];
  // Recent auto-handled items (MONITOR/INVESTIGATE)
  autoHandled: {
    id: string;
    subject: string;
    ts: string;
    tag: string;
    scores: { opportunity: number; truth: number; execution: number; risk: number };
    lane: string;
  }[];
}
