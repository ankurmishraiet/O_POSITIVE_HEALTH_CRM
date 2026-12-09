import { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Users, BadgeCheck, TrendingUp, IndianRupee, Wallet, PhoneCall, PhoneMissed, Download, AlertCircle } from "lucide-react";
import { getCrmReport } from "../../services/CrmReportService";
import { formatCurrency, formatDate, toInputDate, downloadCsv } from "../Leads/leadHelpers";

const COLORS = { leads: "#2563eb", converted: "#10b981" };
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days) => toInputDate(Date.now() - days * DAY);

const PRESETS = [
  { label: "30 days", days: 30 },
  { label: "3 months", days: 90 },
  { label: "6 months", days: 182 },
  { label: "1 year", days: 365 },
];

const SUMMARY_CARDS = [
  { key: "totalLeads", label: "Total Leads", icon: Users, color: "bg-blue-50 text-blue-600" },
  { key: "converted", label: "Converted", icon: BadgeCheck, color: "bg-emerald-50 text-emerald-600" },
  { key: "conversionRatio", label: "Conversion", icon: TrendingUp, color: "bg-violet-50 text-violet-600", suffix: "%" },
  { key: "expectedRevenue", label: "Expected Revenue", icon: IndianRupee, color: "bg-amber-50 text-amber-600", money: true },
  { key: "leadRevenue", label: "Revenue from Leads", icon: Wallet, color: "bg-teal-50 text-teal-600", money: true },
  { key: "collectedRevenue", label: "Total Collected", icon: Wallet, color: "bg-sky-50 text-sky-600", money: true },
  { key: "followUpsCompleted", label: "Follow-ups Done", icon: PhoneCall, color: "bg-indigo-50 text-indigo-600" },
  { key: "followUpsMissed", label: "Follow-ups Missed", icon: PhoneMissed, color: "bg-red-50 text-red-600" },
];

const CELL = "border-t border-slate-100 px-4 py-3 text-sm";

function Card({ title, action, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Table({ headings, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            {headings.map((heading) => (
              <th key={heading} className="px-4 py-2.5 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, rowIndex) => (
            <tr key={rowIndex} className="transition hover:bg-blue-50">
              {cells.map((value, i) => (
                <td key={i} className={`${CELL} ${i === 0 ? "font-medium text-slate-900" : "text-slate-600"}`}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CrmReports() {
  const [range, setRange] = useState({ from: "", to: "" });
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getCrmReport(range.from, range.to)
      .then((data) => {
        if (cancelled) return;
        setReport(data);
        setError("");
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [range]);

  const applyPreset = (days) => setRange({ from: daysAgo(days), to: toInputDate() });

  const exportReport = () => {
    const lines = [
      "Source,Leads,Converted,Conversion %",
      ...report.bySource.map((r) => `${r.source},${r.total},${r.converted},${r.conversion}`),
      "",
      "Team member,Leads,Converted,Conversion %,Follow-ups done,Follow-ups missed",
      ...report.team.map((t) => `"${t.name}",${t.total},${t.converted},${t.conversion},${t.followUpsDone},${t.followUpsMissed}`),
    ];
    downloadCsv(`crm-report-${toInputDate()}.csv`, lines.join("\n"));
  };

  const inputStyle = "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition hover:border-blue-300 focus:border-blue-500";

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">CRM Reports</h1>
            <p className="text-sm text-slate-500">
              {report ? `${formatDate(report.range.from)} to ${formatDate(report.range.to)}` : "Leads, conversion, revenue and team performance"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                onClick={() => applyPreset(preset.days)}
                className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 hover:text-white hover:shadow-md"
              >
                {preset.label}
              </button>
            ))}
            <input type="date" value={range.from} max={range.to || undefined} onChange={(e) => setRange({ ...range, from: e.target.value })} className={inputStyle} />
            <input type="date" value={range.to} min={range.from || undefined} onChange={(e) => setRange({ ...range, to: e.target.value })} className={inputStyle} />
            <button
              onClick={exportReport}
              disabled={!report}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> Export
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {!report ? (
          !error && (
            <div className="grid gap-4 md:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="h-20 animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          )
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {SUMMARY_CARDS.map(({ key, label, icon: Icon, color, money, suffix = "" }) => (
                <div key={key} className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:border-blue-300 hover:shadow-xl">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs text-slate-500">{label}</p>
                    <p className="truncate text-lg font-bold text-slate-900">
                      {money ? formatCurrency(report.summary[key]) : report.summary[key] + suffix}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Monthly Leads">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={report.trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="leads" name="Leads" stroke={COLORS.leads} strokeWidth={2} />
                      <Line type="monotone" dataKey="converted" name="Converted" stroke={COLORS.converted} strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title="Leads by Source">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.bySource}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="source" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="total" name="Leads" fill={COLORS.leads} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="converted" name="Converted" fill={COLORS.converted} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Source Conversion">
                <Table
                  headings={["Source", "Leads", "Converted", "Conversion"]}
                  rows={report.bySource.map((r) => [r.source, r.total, r.converted, `${r.conversion}%`])}
                />
              </Card>

              <Card title="Status and Pipeline">
                <div className="grid gap-6 sm:grid-cols-2">
                  {[
                    { title: "Status", items: report.byStatus.map((r) => [r.status, r.total]) },
                    { title: "Stage", items: report.byStage.map((r) => [r.stage, r.total]) },
                  ].map(({ title, items }) => (
                    <div key={title} className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
                      {items.map(([name, total]) => (
                        <div key={name}>
                          <div className="mb-1 flex justify-between text-sm">
                            <span className="text-slate-700">{name}</span>
                            <span className="font-medium text-slate-900">{total}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100">
                            <div
                              className="h-2 rounded-full bg-blue-500 transition-all"
                              style={{ width: `${report.summary.totalLeads ? (total / report.summary.totalLeads) * 100 : 0}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Card title="Team Performance">
              {report.team.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No assigned leads in this period</p>
              ) : (
                <Table
                  headings={["Team member", "Leads", "Converted", "Conversion", "Follow-ups done", "Follow-ups missed"]}
                  rows={report.team.map((t) => [t.name, t.total, t.converted, `${t.conversion}%`, t.followUpsDone, t.followUpsMissed])}
                />
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
