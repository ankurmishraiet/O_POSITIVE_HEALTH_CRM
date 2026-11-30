// Small coloured label: green for Confirmed, orange for Pending.

const STYLES = {
  Confirmed: "bg-emerald-50 text-emerald-600",
  Pending: "bg-amber-50 text-amber-600",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ${STYLES[status] || "bg-slate-100 text-slate-600"}`}
    >
      {status}
    </span>
  );
}
