interface StatusBadgeProps {
  status: "ok" | "warning" | "error" | "offline";
  label: string;
}

const colors = {
  ok: "bg-accent-green/20 text-accent-green border-accent-green/30",
  warning: "bg-accent-amber/20 text-accent-amber border-accent-amber/30",
  error: "bg-accent-red/20 text-accent-red border-accent-red/30",
  offline: "bg-gray-700/20 text-gray-500 border-gray-600/30",
};

const dots = {
  ok: "bg-accent-green",
  warning: "bg-accent-amber",
  error: "bg-accent-red",
  offline: "bg-gray-500",
};

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${colors[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[status]} ${status === "ok" ? "animate-pulse" : ""}`} />
      {label}
    </span>
  );
}
