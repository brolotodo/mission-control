"use client";
import { usePolling } from "@/hooks/usePolling";
import { Bell, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { OpportunityEntry } from "@/lib/types";

export default function ApprovalsQueue() {
  const { data, loading } = usePolling<{ pendingApprovals: OpportunityEntry[] }>("/api/approvals", 5_000);

  if (loading || !data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-4 bg-surface-700 rounded w-36 mb-4" />
        <div className="h-24 bg-surface-700 rounded" />
      </div>
    );
  }

  const count = data.pendingApprovals.length;

  return (
    <div className={`bg-surface-800 rounded-xl p-5 border ${count > 0 ? "border-accent-amber/30" : "border-surface-600"}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell className={`w-4 h-4 ${count > 0 ? "text-accent-amber" : "text-gray-500"}`} />
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Approvals</h2>
        </div>
        {count > 0 && (
          <span className="bg-accent-amber/20 text-accent-amber text-xs font-bold px-2 py-0.5 rounded-full">
            {count}
          </span>
        )}
      </div>

      {count === 0 ? (
        <p className="text-xs text-gray-500">No pending approvals</p>
      ) : (
        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {data.pendingApprovals.slice(0, 10).map((item) => (
            <div key={item.id} className="p-2.5 rounded-lg border border-accent-amber/10 hover:bg-surface-700/50 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-200 truncate">{item.subject}</span>
                {item.source.startsWith("http") && (
                  <a href={item.source} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-3 h-3 text-gray-500 hover:text-accent-blue" />
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500">
                <span>opp: {item.scores.opportunity}</span>
                <span>truth: {item.scores.truth}</span>
                <span>risk: {item.scores.risk}</span>
                <span className="ml-auto">
                  {formatDistanceToNow(new Date(item.ts), { addSuffix: true })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
