import path from "path";
import os from "os";

const OPENCLAW_ROOT = path.join(os.homedir(), ".openclaw");
const WORKSPACE = path.join(OPENCLAW_ROOT, "workspace-core");

export const PATHS = {
  missionControlConfig: path.join(WORKSPACE, "config", "mission_control_config.json"),
  missionControlState: path.join(WORKSPACE, "memory", "mission_control_state.json"),
  cronJobs: path.join(OPENCLAW_ROOT, "cron", "jobs.json"),
  dropQueue: path.join(WORKSPACE, "memory", "drop-queue.json"),
  opportunityLog: path.join(WORKSPACE, "memory", "opportunity-log.jsonl"),
  behavioralLedger: path.join(WORKSPACE, "memory", "behavioral-ledger.md"),
  paperTradingState: path.join(WORKSPACE, "memory", "paper_trading_state.json"),
  paperTradingLog: path.join(WORKSPACE, "memory", "paper_trading_log.jsonl"),
  gatewayLog: path.join(OPENCLAW_ROOT, "logs", "gateway.log"),
  gatewayErrorLog: path.join(OPENCLAW_ROOT, "logs", "gateway.err.log"),
  configAudit: path.join(OPENCLAW_ROOT, "logs", "config-audit.jsonl"),
  openclawConfig: path.join(OPENCLAW_ROOT, "openclaw.json"),
  memoryDir: path.join(WORKSPACE, "memory"),
};

export const POLLING_INTERVALS = {
  activity: 10_000,
  portfolio: 15_000,
  approvals: 5_000,
  health: 30_000,
  pipeline: 10_000,
  schedule: 60_000,
};
