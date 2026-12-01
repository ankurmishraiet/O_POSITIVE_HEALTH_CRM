import { FlaskConical, Clock3, BadgeCheck } from "lucide-react";

// "status" is the filter applied when the card is clicked ("" shows everything)
const CARDS = [
  { key: "total", label: "Total Reports", status: "", icon: FlaskConical, color: "bg-blue-50 text-blue-600", ring: "ring-blue-400" },
  { key: "pending", label: "Pending Review", status: "Pending Review", icon: Clock3, color: "bg-amber-50 text-amber-600", ring: "ring-amber-400" },
  { key: "reviewed", label: "Reviewed", status: "Reviewed", icon: BadgeCheck, color: "bg-emerald-50 text-emerald-600", ring: "ring-emerald-400" },
];

export default function LabReportStats({ stats, activeStatus, onSelect }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {CARDS.map((card) => {
        const Icon = card.icon;
        const isActive = activeStatus === card.status;

        return (
          <button
            key={card.key}
            onClick={() => onSelect(card.status)}
            className={`group flex items-center gap-4 rounded-xl border bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-xl ${
              isActive ? `border-transparent ring-2 ${card.ring}` : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 ${card.color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500">{card.label}</p>
              {stats ? (
                <>
                  <p className="text-2xl font-semibold text-slate-900">{stats[card.key]}</p>
                </>
              ) : (
                <div className="mt-1 h-7 w-10 animate-pulse rounded bg-slate-100" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
