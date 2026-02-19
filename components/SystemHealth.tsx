"use client";
import { usePolling } from "@/hooks/usePolling";
import StatusBadge from "./StatusBadge";
import { Activity, Cpu, Clock, AlertTriangle, Radio } from "lucide-react";
import type { HealthStatus } from "@/lib/types";

export default function SystemHealth() {
  const { data, loading } = usePolling<HealthStatus>("/api/health", 30_000);

  if (loading || !data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-4 bg-surface-700 rounded w-32 mb-4" />
        <div className="h-20 bg-surface-700 rounded" />
      </div>
    );
  }

  const gwStatus = data.gateway.recentErrors > 5
    ? "error"
    : data.gateway.recentErrors > 0
      ? "warning"
      : "ok";

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-accent-blue" />
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">System Health</h2>
      </div>

      <div className="space-y-3">
        {/* Status badges row */}
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-gray-500" />
            <StatusBadge
              status={data.ollama.up ? "ok" : "error"}
              label={data.ollama.up ? `Ollama (${data.ollama.models.length} models)` : "Ollama Down"}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-gray-500" />
            <StatusBadge
              status={data.cronJobs.errored > 0 ? "warning" : "ok"}
              label={`Cron: ${data.cronJobs.enabled}/${data.cronJobs.total} active`}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-gray-500" />
            <StatusBadge
              status={gwStatus}
              label={gwStatus === "ok" ? "Gateway: clean" : `Gateway: ${data.gateway.errorTypes.length} issue${data.gateway.errorTypes.length !== 1 ? "s" : ""}`}
            />
          </div>
        </div>

        {/* Gateway error breakdown */}
        {data.gateway.errorTypes.length > 0 && (
          <div className="p-2.5 bg-surface-900/50 rounded-lg border border-surface-600">
            <div className="flex items-center gap-1.5 text-[10px] text-gray-500 mb-2">
              <Radio className="w-3 h-3" />
              Gateway errors (last hour)
            </div>
            <div className="space-y-1.5">
              {data.gateway.errorTypes.map((et, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className={`text-xs font-mono font-bold shrink-0 w-6 text-right ${
                    et.count > 20 ? "text-accent-red" : et.count > 5 ? "text-accent-amber" : "text-gray-400"
                  }`}>
                    {et.count}x
                  </span>
                  <span className="text-[11px] text-gray-400 font-mono">{et.message}</span>
                </div>
              ))}
            </div>
            {data.gateway.recentWarnings > 0 && (
              <div className="text-[9px] text-gray-600 mt-1.5">
                + {data.gateway.recentWarnings} info/diagnostic lines
              </div>
            )}
          </div>
        )}

        {/* Cron error details */}
        {data.cronJobs.lastErrors.length > 0 && (
          <div className="p-2.5 bg-accent-red/5 rounded-lg border border-accent-red/10">
            <div className="flex items-center gap-1.5 text-xs text-accent-red mb-1">
              <AlertTriangle className="w-3 h-3" />
              Cron Errors
            </div>
            {data.cronJobs.lastErrors.map((e, i) => (
              <div key={i} className="text-xs text-gray-400 truncate">
                {e.name}: {e.error}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
