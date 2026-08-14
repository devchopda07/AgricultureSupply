type StatusBadgeProps = {
  status?: string;
};

const statusStyles: Record<string, string> = {
  paid: "bg-emerald-600 text-white",
  completed: "bg-emerald-600 text-white",
  active: "bg-emerald-600 text-white",
  pending: "bg-amber-100 text-amber-900",
  expiring: "bg-amber-100 text-amber-900",
  delayed: "bg-red-600 text-white",
  failed: "bg-red-600 text-white",
  cancelled: "bg-red-600 text-white",
  unknown: "bg-slate-100 text-slate-700",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const key = status?.toLowerCase() ?? "unknown";
  const label = status ? status.replace(/\b\w/g, (char) => char.toUpperCase()) : "Unknown";
  const badgeClass = statusStyles[key] ?? statusStyles.unknown;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold leading-none ${badgeClass}`}
    >
      {label}
    </span>
  );
}
