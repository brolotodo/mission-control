"use client";
import { format } from "date-fns";

export default function StatusPill({ status = "ok", lastChecked = new Date().toISOString(), summary = "All systems nominal" }: { status?: string; lastChecked?: string; summary?: string }) {
  const color = status === "ok" ? "bg-green-400" : status === "warning" ? "bg-amber-400" : "bg-red-500";
  return (
    <div className="flex items-center gap-3">
      <span className={`h-3 w-3 rounded-full ${color}`} />
      <div>
        <div className="text-sm font-semibold text-gray-100">{summary}</div>
        <div className="text-xs text-gray-400">Last checked: {format(new Date(lastChecked), "HH:mm")}</div>
      </div>
    </div>
  );
}
