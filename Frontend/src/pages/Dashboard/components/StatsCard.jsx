import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// Background and icon colour for each colour name
const COLORS = {
  blue: "bg-blue-50 text-blue-600",
  orange: "bg-orange-50 text-orange-500",
  indigo: "bg-indigo-50 text-indigo-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-red-500",
};

export default function StatsCard({ label, value, change, linkText, to, icon, color }) {
  // A component name must start with a capital letter, so we rename icon to Icon
  const Icon = icon;

  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
    >
      {/* Coloured icon box */}
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${COLORS[color]}`}>
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0">
        <p className="text-xs leading-tight text-slate-500">{label}</p>
        <p className="text-2xl font-bold leading-tight text-slate-900">{value}</p>

        {/* Green up arrow for a rise, red down arrow for a fall. Hidden when there is no change */}
        {change > 0 && <p className="text-xs text-emerald-600">↑ {change}% from yesterday</p>}
        {change < 0 && <p className="text-xs text-red-500">↓ {Math.abs(change)}% from yesterday</p>}

        {/* Shown only when "linkText" is given (Emergency Alerts card) */}
        {linkText && (
          <span className="flex items-center gap-1 text-xs font-medium text-blue-600">
            {linkText} <ArrowRight className="h-3 w-3" />
          </span>
        )}
      </div>
    </Link>
  );
}