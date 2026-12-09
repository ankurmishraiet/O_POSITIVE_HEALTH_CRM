import { useEffect, useState } from "react";
import { BadgeCheck, PhoneCall, IndianRupee, PhoneMissed, FileText, Users, Download, AlertCircle, Info, Lock } from "lucide-react";
import PerformanceTable from "./components/PerformanceTable";
import SetTarget from "./SetTarget";
import useTeamAccess from "./useTeamAccess";
import { useAuth } from "../../context/AuthContext";
import { getTeamPerformance } from "../../services/TeamPerformanceService";
import { formatCurrency, downloadCsv } from "../Leads/leadHelpers";
import { currentMonth, monthLabel, roleLabel, progressColor } from "./teamHelpers";

const CARDS = [
  { key: "conversions", label: "Conversions", icon: BadgeCheck, color: "bg-emerald-50 text-emerald-600", withTarget: true },
  { key: "followUps", label: "Follow-ups Done", icon: PhoneCall, color: "bg-indigo-50 text-indigo-600", withTarget: true },
  { key: "revenue", label: "Revenue", icon: IndianRupee, color: "bg-amber-50 text-amber-600", withTarget: true, money: true },
  { key: "followUpsMissed", label: "Follow-ups Missed", icon: PhoneMissed, color: "bg-red-50 text-red-600" },
  { key: "estimatesSent", label: "Estimates Sent", icon: FileText, color: "bg-sky-50 text-sky-600" },
  { key: "members", label: "Team Members", icon: Users, color: "bg-blue-50 text-blue-600" },
];

const percent = (part, total) => (total ? Math.min(Math.round((part / total) * 100), 100) : 0);

function SummaryCard({ card, totals }) {
  const Icon = card.icon;
  const show = (value) => (card.money ? formatCurrency(value) : value);
  const target = card.withTarget ? totals[`${card.key}Target`] : 0;
  const achieved = totals[`${card.key}Achieved`];
  const progress = percent(achieved, target);

  return (
    <div className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:border-blue-300 hover:shadow-xl">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${card.color}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs text-slate-500">{card.label}</p>
          <p className="truncate text-lg font-semibold text-slate-900">{show(totals[card.key])}</p>
        </div>
      </div>
      {target > 0 && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs text-slate-500">
            <span>{show(achieved)} of {show(target)} target</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${progressColor(progress)}`} style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function TeamPerformance() {
  const { user } = useAuth();
  const access = useTeamAccess(user);
  const [month, setMonth] = useState(currentMonth);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (!access.canView || !month) return;
    let cancelled = false;
    getTeamPerformance(month)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError("");
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [access.canView, month, refreshKey]);

  const exportCsv = () => {
    const lines = [
      "Rank,Member,Role,Leads,Conversions,Conversion target,Follow-ups,Follow-up target,Revenue,Revenue target,Missed,Estimates sent,Estimates won,Score %",
      ...data.team.map((m) =>
        [m.rank, `"${m.name}"`, roleLabel(m.role), m.leadsAssigned, m.conversions, m.target?.conversions || "", m.followUps, m.target?.followUps || "",
          m.revenue, m.target?.revenue || "", m.followUpsMissed, m.estimatesSent, m.estimatesAccepted, m.score ?? ""].join(",")
      ),
    ];
    downloadCsv(`team-performance-${month}.csv`, lines.join("\n"));
  };

  if (access.loading) return <div className="m-6 h-40 animate-pulse rounded-xl bg-slate-200" />;

  if (!access.canView) {
    return (
      <div className="flex min-h-full items-center justify-center bg-slate-50 p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <Lock className="mx-auto h-10 w-10 text-slate-300" />
          <h1 className="mt-3 text-lg font-semibold text-slate-900">Managers only</h1>
          <p className="mt-1 text-sm text-slate-500">Team performance is visible to sales managers and admins.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Team Targets & Performance</h1>
            <p className="text-sm text-slate-500">{monthLabel(month || currentMonth())} leaderboard</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={month}
              max={currentMonth()}
              onChange={(e) => setMonth(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition hover:border-blue-300 focus:border-blue-500"
            />
            <button
              onClick={exportCsv}
              disabled={!data}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> Export
            </button>
          </div>
        </div>

        {!access.managerExists && (
          <p className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            <Info className="h-4 w-4 shrink-0" /> Everyone can see this page until a Sales Manager user is created. After that only managers and admins will see it.
          </p>
        )}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setRefreshKey((k) => k + 1)} className="font-medium underline hover:text-red-900">Try again</button>
          </div>
        )}

        {!data ? (
          !error && (
            <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
              {CARDS.map((card) => (
                <div key={card.key} className="h-24 animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          )
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {CARDS.map((card) => (
                <SummaryCard key={card.key} card={card} totals={data.totals} />
              ))}
            </div>

            {data.team.length === 0 ? (
              <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <Users className="h-10 w-10 text-slate-300" />
                <p className="mt-3 font-medium text-slate-900">No team members yet</p>
                <p className="text-sm text-slate-500">Create users with a sales role (receptionist, counsellor, team leader) in Settings.</p>
              </div>
            ) : (
              <PerformanceTable team={data.team} canSetTargets={access.canSetTargets} onSetTarget={setEditing} />
            )}
          </>
        )}
      </div>

      {editing && (
        <SetTarget
          member={editing}
          month={month}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
