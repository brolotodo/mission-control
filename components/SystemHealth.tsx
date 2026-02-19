"use client";
import { usePolling } from "@/hooks/usePolling";
import StatusBadge from "./StatusBadge";
import { Activity, Cpu, Clock, AlertTriangle } from "lucide-react";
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

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-accent-blue" />
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">System Health</h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Ollama */}
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-gray-500" />
          <StatusBadge
            status={data.ollama.up ? "ok" : "error"}
            label={data.ollama.up ? `Ollama (${data.ollama.models.length} models)` : "Ollama Down"}
          />
        </div>

        {/* Cron */}
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <StatusBadge
            status={data.cronJobs.errored > 0 ? "warning" : "ok"}
            label={`Cron: ${data.cronJobs.enabled}/${data.cronJobs.total} active`}
          />
        </div>

        {/* Gateway */}
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-gray-500" />
          <StatusBadge
            status={data.gateway.recentErrors > 5 ? "error" : data.gateway.recentErrors > 0 ? "warning" : "ok"}
            label={`Gateway: ${data.gateway.recentErrors} errors/hr`}
          />
        </div>

        {/* Error details */}
        {data.cronJobs.lastErrors.length > 0 && (
          <div className="col-span-2 mt-2 p-3 bg-accent-red/5 rounded-lg border border-accent-red/10">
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
