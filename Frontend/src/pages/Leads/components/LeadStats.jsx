import { Users, Sparkles, PhoneCall, Star, BadgeCheck, XCircle, TrendingUp } from "lucide-react";

// "status" is the filter applied when the card is clicked ("" shows everything)
const CARDS = [
  { label: "Total Leads", status: "", icon: Users, color: "bg-blue-50 text-blue-600", ring: "ring-blue-400" },
  { label: "New", status: "New", icon: Sparkles, color: "bg-sky-50 text-sky-600", ring: "ring-sky-400" },
  { label: "Contacted", status: "Contacted", icon: PhoneCall, color: "bg-indigo-50 text-indigo-600", ring: "ring-indigo-400" },
  { label: "Interested", status: "Interested", icon: Star, color: "bg-amber-50 text-amber-600", ring: "ring-amber-400" },
  { label: "Converted", status: "Converted", icon: BadgeCheck, color: "bg-emerald-50 text-emerald-600", ring: "ring-emerald-400" },
  { label: "Lost", status: "Lost", icon: XCircle, color: "bg-red-50 text-red-600", ring: "ring-red-400" },
];

export default function LeadStats({ stats, activeStatus, onSelect }) {
  const valueOf = (card) => (card.status ? stats.status[card.status] : stats.total);

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
      {CARDS.map((card) => {
        const Icon = card.icon;
        const isActive = activeStatus === card.status;

        return (
          <button
            key={card.label}
            onClick={() => onSelect(card.status)}
            className={`group flex items-center gap-3 rounded-xl border bg-white p-4 text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-xl ${
              isActive ? `border-transparent ring-2 ${card.ring}` : "border-slate-200 hover:border-blue-300"
            }`}
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${card.color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs text-slate-500">{card.label}</p>
              {stats ? (
                <p className="text-xl font-semibold text-slate-900">{valueOf(card)}</p>
              ) : (
                <div className="mt-1 h-6 w-8 animate-pulse rounded bg-slate-100" />
              )}
            </div>
          </button>
        );
      })}

      <div className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:border-blue-300 hover:shadow-xl">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
          <TrendingUp className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500">Conversion</p>
          {stats ? (
            <p className="text-xl font-semibold text-slate-900">{stats.conversionRatio}%</p>
          ) : (
            <div className="mt-1 h-6 w-8 animate-pulse rounded bg-slate-100" />
          )}
        </div>
      </div>
    </div>
  );
}
