"use client";
import { usePolling } from "@/hooks/usePolling";
import { Clock, Zap, TrendingUp, AlertTriangle, Settings, MousePointer } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { ActivityEvent } from "@/lib/types";

const typeIcons: Record<string, React.ElementType> = {
  cron: Clock,
  trade: TrendingUp,
  opportunity: Zap,
  alert: AlertTriangle,
  system: Settings,
  interaction: MousePointer,
};

const severityColors: Record<string, string> = {
  info: "border-surface-600",
  warning: "border-accent-amber/30",
  error: "border-accent-red/30",
  success: "border-accent-green/30",
};

const severityDots: Record<string, string> = {
  info: "bg-accent-blue",
  warning: "bg-accent-amber",
  error: "bg-accent-red",
  success: "bg-accent-green",
};

export default function ActivityTimeline() {
  const { data, loading } = usePolling<{ events: ActivityEvent[] }>("/api/activity", 10_000);

  if (loading || !data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-4 bg-surface-700 rounded w-40 mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-surface-700 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-accent-blue" />
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Activity</h2>
        </div>
        <span className="text-xs text-gray-500">{data.events.length} events</span>
      </div>

      <div className="space-y-1 max-h-80 overflow-y-auto">
        {data.events.slice(0, 30).map((event, i) => {
          const Icon = typeIcons[event.type] || Settings;
          return (
            <div
              key={i}
              className={`flex items-start gap-3 p-2.5 rounded-lg border ${severityColors[event.severity]} hover:bg-surface-700/50 transition-colors`}
            >
              <div className="mt-0.5 relative">
                <Icon className="w-3.5 h-3.5 text-gray-500" />
                <span className={`absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ${severityDots[event.severity]}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-200 truncate">{event.title}</span>
                  <span className="text-[10px] text-gray-500 whitespace-nowrap">
                    {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-xs text-gray-500 truncate">{event.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
