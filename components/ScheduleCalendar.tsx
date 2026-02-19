"use client";
import { usePolling } from "@/hooks/usePolling";
import { Calendar, CheckCircle, XCircle, PauseCircle } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import type { CronJob } from "@/lib/types";

export default function ScheduleCalendar() {
  const { data, loading } = usePolling<{ jobs: CronJob[] }>("/api/schedule", 60_000);

  if (loading || !data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-4 bg-surface-700 rounded w-32 mb-4" />
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 bg-surface-700 rounded" />
          ))}
        </div>
      </div>
    );
  }

  const sortedJobs = [...data.jobs].sort((a, b) => {
    if (!a.enabled && b.enabled) return 1;
    if (a.enabled && !b.enabled) return -1;
    return (a.state.nextRunAtMs || Infinity) - (b.state.nextRunAtMs || Infinity);
  });

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-4 h-4 text-accent-purple" />
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Schedule</h2>
      </div>

      <div className="space-y-1.5 max-h-64 overflow-y-auto">
        {sortedJobs.map((job) => (
          <div
            key={job.id}
            className={`flex items-center gap-3 p-2.5 rounded-lg border ${
              !job.enabled ? "border-surface-600 opacity-40" : "border-surface-600 hover:bg-surface-700/50"
            } transition-colors`}
          >
            {/* Status icon */}
            {!job.enabled ? (
              <PauseCircle className="w-4 h-4 text-gray-600 shrink-0" />
            ) : job.state.lastStatus === "ok" ? (
              <CheckCircle className="w-4 h-4 text-accent-green shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-accent-red shrink-0" />
            )}

            {/* Job info */}
            <div className="flex-1 min-w-0">
              <div className="text-sm text-gray-200 truncate">{job.name}</div>
              <div className="text-[10px] text-gray-500">
                {job.schedule.kind === "cron" && job.schedule.expr}
                {job.schedule.kind === "every" && `every ${Math.round((job.schedule.everyMs || 0) / 60000)}m`}
                {job.schedule.kind === "at" && `once at ${job.schedule.at ? format(new Date(job.schedule.at), "MMM d HH:mm") : "?"}`}
              </div>
            </div>

            {/* Next run */}
            <div className="text-right shrink-0">
              {job.enabled && job.state.nextRunAtMs ? (
                <div className="text-[10px] text-gray-500">
                  {job.state.nextRunAtMs > Date.now()
                    ? `in ${formatDistanceToNow(new Date(job.state.nextRunAtMs))}`
                    : "overdue"}
                </div>
              ) : (
                <div className="text-[10px] text-gray-600">disabled</div>
              )}
              {job.state.lastRunAtMs > 0 && (
                <div className="text-[10px] text-gray-600">
                  ran {formatDistanceToNow(new Date(job.state.lastRunAtMs), { addSuffix: true })}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
