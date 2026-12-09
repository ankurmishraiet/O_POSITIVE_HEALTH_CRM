import { Link } from "react-router-dom";
import { Target, UserPlus, Stethoscope, BedDouble, IndianRupee, PhoneCall, PhoneMissed, TrendingUp } from "lucide-react";
import { formatCurrency } from "../../Leads/leadHelpers";

const TILES = [
  { key: "totalLeads", label: "Total Leads", to: "/leads", icon: Target, color: "bg-blue-50 text-blue-600" },
  { key: "newToday", label: "New Leads Today", to: "/leads", icon: UserPlus, color: "bg-sky-50 text-sky-600" },
  { key: "opd", label: "In OPD", to: "/leads", icon: Stethoscope, color: "bg-amber-50 text-amber-600" },
  { key: "ipd", label: "In IPD", to: "/leads", icon: BedDouble, color: "bg-indigo-50 text-indigo-600" },
  { key: "collectedRevenue", label: "Revenue Collected", to: "/billing", icon: IndianRupee, color: "bg-emerald-50 text-emerald-600", money: true },
  { key: "pendingFollowUps", label: "Pending Follow-ups", to: "/follow-ups?view=pending", icon: PhoneCall, color: "bg-orange-50 text-orange-500" },
  { key: "missedFollowUps", label: "Missed Follow-ups", to: "/follow-ups?view=missed", icon: PhoneMissed, color: "bg-red-50 text-red-500" },
  { key: "conversionRatio", label: "Conversion Ratio", to: "/leads", icon: TrendingUp, color: "bg-violet-50 text-violet-600", suffix: "%" },
];

export default function CrmOverview({ crm }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">CRM Overview</h2>
        <span className="text-xs text-slate-500">Expected revenue: {formatCurrency(crm.expectedRevenue)}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {TILES.map(({ key, label, to, icon: Icon, color, money, suffix = "" }) => (
          <Link
            key={key}
            to={to}
            className="group flex items-center gap-3 rounded-lg border border-slate-100 p-3 transition duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:border-blue-400 hover:bg-blue-50 hover:shadow-lg"
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs text-slate-500">{label}</p>
              <p className="truncate text-lg font-bold text-slate-900">{money ? formatCurrency(crm[key]) : crm[key] + suffix}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
