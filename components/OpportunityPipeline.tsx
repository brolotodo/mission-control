"use client";
import { usePolling } from "@/hooks/usePolling";
import {
  Inbox, Eye, Search, ShieldAlert, CheckCircle,
  Clock, Zap, AlertTriangle, ArrowDownToLine,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { PipelineOverview } from "@/lib/types";

function ScoreBar({ label, value, max = 10, color }: { label: string; value: number; max?: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[9px] text-gray-500 w-7 text-right">{label}</span>
      <div className="flex-1 h-1 bg-surface-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[9px] text-gray-400 w-3">{value}</span>
    </div>
  );
}

function TriageBucket({
  icon: Icon,
  label,
  count,
  total,
  color,
  description,
}: {
  icon: React.ElementType;
  label: string;
  count: number;
  total: number;
  color: string;
  description: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg bg-surface-900/50">
      <Icon className={`w-4 h-4 ${color} shrink-0`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-300">{label}</span>
          <span className={`text-sm font-mono font-bold ${color}`}>{count}</span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <div className="flex-1 h-1 bg-surface-700 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${color.replace("text-", "bg-")}`} style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[9px] text-gray-600">{pct}%</span>
        </div>
        <p className="text-[9px] text-gray-600 mt-0.5">{description}</p>
      </div>
    </div>
  );
}

export default function OpportunityPipeline() {
  const { data, loading } = usePolling<PipelineOverview>("/api/pipeline", 10_000);

  if (loading || !data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-4 bg-surface-700 rounded w-44 mb-4" />
        <div className="h-40 bg-surface-700 rounded" />
      </div>
    );
  }

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-accent-amber" />
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Opportunity Pipeline</h2>
        <span className="text-[10px] text-gray-600 ml-auto">{data.triage.total} total scored</span>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Column 1: Inflow */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <ArrowDownToLine className="w-3 h-3 text-gray-500" />
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Inflow</span>
          </div>
          <div className="space-y-2">
            <div className="p-2.5 rounded-lg bg-surface-900/50 border border-surface-600">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <Inbox className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-xs text-gray-300">Drop Queue</span>
                </div>
                <span className={`text-sm font-mono font-bold ${data.sources.dropQueue.count > 0 ? "text-accent-amber" : "text-gray-500"}`}>
                  {data.sources.dropQueue.count}
                </span>
              </div>
              <p className="text-[9px] text-gray-600">Unprocessed items waiting to be scored</p>
              {data.sources.dropQueue.oldestTs && (
                <p className="text-[9px] text-gray-500 mt-1">
                  Oldest: {formatDistanceToNow(new Date(data.sources.dropQueue.oldestTs), { addSuffix: true })}
                </p>
              )}
            </div>
            <div className="p-2.5 rounded-lg bg-surface-900/50">
              <div className="text-[10px] text-gray-500 mb-1.5">Sources breakdown</div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Queue digest</span>
                  <span className="text-gray-300 font-mono">{data.sources.queueDigest}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Discovered</span>
                  <span className="text-gray-300 font-mono">{data.sources.discovered}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Curated</span>
                  <span className="text-gray-300 font-mono">{data.sources.curated}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Triage */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Search className="w-3 h-3 text-gray-500" />
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Auto-Triage</span>
          </div>
          <div className="space-y-1.5">
            <TriageBucket
              icon={Eye}
              label="Monitor"
              count={data.triage.monitor}
              total={data.triage.total}
              color="text-accent-blue"
              description="Watching passively, no action needed"
            />
            <TriageBucket
              icon={Search}
              label="Investigate"
              count={data.triage.investigate}
              total={data.triage.total}
              color="text-accent-purple"
              description="Flagged for deeper research"
            />
            <TriageBucket
              icon={ShieldAlert}
              label="Needs Approval"
              count={data.triage.requiresApproval}
              total={data.triage.total}
              color="text-accent-amber"
              description="High-stakes, requires your sign-off"
            />
          </div>
        </div>

        {/* Column 3: Your Decisions */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <CheckCircle className="w-3 h-3 text-gray-500" />
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Your Decisions</span>
          </div>
          <div className="space-y-2">
            {/* Decision stats */}
            <div className="p-2.5 rounded-lg bg-surface-900/50">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-400">Approved</span>
                <span className="text-sm font-mono font-bold text-accent-green">{data.decisions.approved}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Awaiting you</span>
                <span className={`text-sm font-mono font-bold ${data.decisions.pendingApproval > 0 ? "text-accent-amber" : "text-gray-500"}`}>
                  {data.decisions.pendingApproval}
                </span>
              </div>
            </div>

            {/* Items needing attention */}
            {data.needsAttention.length > 0 && (
              <div>
                <div className="text-[10px] text-gray-500 mb-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  Needs attention
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {data.needsAttention.map((item) => (
                    <div key={item.id} className="p-2 rounded-lg bg-surface-900/50 border border-accent-amber/10">
                      <div className="flex items-center gap-1 mb-1">
                        {item.highStakes && (
                          <ShieldAlert className="w-2.5 h-2.5 text-accent-red shrink-0" />
                        )}
                        <span className="text-[10px] text-gray-300 truncate">{item.subject}</span>
                      </div>
                      <div className="space-y-0.5">
                        <ScoreBar label="opp" value={item.scores.opportunity} color="bg-accent-green" />
                        <ScoreBar label="risk" value={item.scores.risk} color="bg-accent-red" />
                        <ScoreBar label="truth" value={item.scores.truth} color="bg-accent-blue" />
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[8px] text-gray-600">{item.lane}</span>
                        <span className="text-[8px] text-gray-600">
                          {formatDistanceToNow(new Date(item.ts), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom: recent auto-handled for context */}
      {data.autoHandled.length > 0 && (
        <div className="mt-3 pt-3 border-t border-surface-700">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Clock className="w-3 h-3 text-gray-600" />
            <span className="text-[10px] text-gray-600">Recently auto-triaged (no action needed)</span>
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {data.autoHandled.map((item) => (
              <div key={item.id} className="shrink-0 px-2 py-1 rounded bg-surface-900/50 text-[9px] text-gray-500 max-w-[200px] truncate">
                {item.subject}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
