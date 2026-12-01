import { Receipt, BadgeCheck, Clock3 } from "lucide-react";

// "status" is the filter applied when the card is clicked ("" shows everything)
const CARDS = [
  { key: "total", label: "Total Billed", status: "", icon: Receipt, color: "bg-blue-50 text-blue-600", ring: "ring-blue-400", sub: "totalCount" },
  { key: "paid", label: "Paid", status: "Paid", icon: BadgeCheck, color: "bg-emerald-50 text-emerald-600", ring: "ring-emerald-400", sub: "paidCount" },
  { key: "unpaid", label: "Unpaid", status: "Unpaid", icon: Clock3, color: "bg-red-50 text-red-600", ring: "ring-red-400", sub: "unpaidCount" },
];

export default function InvoiceStats({ stats, activeStatus, onSelect }) {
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
                  {card.sub && <p className="text-xs text-slate-500">{stats[card.sub]}</p>}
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
