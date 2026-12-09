import { useEffect, useState } from "react";
import { FilePlus2, FileText, FilePen, Send, BadgeCheck, XCircle, TrendingUp, Search, RotateCcw, AlertCircle } from "lucide-react";
import EstimateTable from "./components/EstimateTable";
import AddEstimate from "./AddEstimate";
import EstimateDetails from "./EstimateDetails";
import { getEstimates, getEstimateStats, updateEstimateStatus, deleteEstimate } from "../../services/EstimateService";
import { formatCurrency, INPUT_STYLE } from "../Leads/leadHelpers";
import { ESTIMATE_STATUSES } from "./estimateHelpers";

const SEARCH_DELAY_MS = 400;

const CARDS = [
  { label: "Total", status: "", icon: FileText, color: "bg-blue-50 text-blue-600", ring: "ring-blue-400" },
  { label: "Draft", status: "Draft", icon: FilePen, color: "bg-slate-100 text-slate-600", ring: "ring-slate-400" },
  { label: "Sent", status: "Sent", icon: Send, color: "bg-sky-50 text-sky-600", ring: "ring-sky-400" },
  { label: "Accepted", status: "Accepted", icon: BadgeCheck, color: "bg-emerald-50 text-emerald-600", ring: "ring-emerald-400" },
  { label: "Rejected", status: "Rejected", icon: XCircle, color: "bg-red-50 text-red-600", ring: "ring-red-400" },
];

export default function Estimates() {
  const [estimates, setEstimates] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [form, setForm] = useState(null);
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => ({ ...f, search })), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getEstimates(filters), getEstimateStats()])
      .then(([list, counts]) => {
        if (cancelled) return;
        setEstimates(list);
        setStats(counts);
        setError("");
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [filters, refreshKey]);

  const reload = () => setRefreshKey((key) => key + 1);

  const resetFilters = () => {
    setSearch("");
    setFilters({ search: "", status: "" });
  };

  const afterSave = () => {
    setForm(null);
    setViewing(null);
    reload();
  };

  const markSent = async (estimate) => {
    if (estimate.status !== "Draft") return;
    try {
      await updateEstimateStatus(estimate._id, "Sent");
      reload();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (estimate) => {
    if (!window.confirm(`Delete estimate ${estimate.estimateNo}?`)) return;
    try {
      await deleteEstimate(estimate._id);
      reload();
    } catch (e) {
      setError(e.message);
    }
  };

  const countOf = (status) => (status ? stats.byStatus[status].count : stats.total);

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Treatment Estimates</h1>
            <p className="text-sm text-slate-500">
              {stats ? `${formatCurrency(stats.byStatus.Accepted.value)} accepted, ${formatCurrency(stats.byStatus.Sent.value)} waiting for reply` : "Cost estimates shared with leads"}
            </p>
          </div>
          <button
            onClick={() => setForm({})}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
          >
            <FilePlus2 className="h-4 w-4" /> New Estimate
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={reload} className="font-medium underline hover:text-red-900">Try again</button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {CARDS.map((card) => {
            const Icon = card.icon;
            const isActive = filters.status === card.status;
            return (
              <button
                key={card.label}
                onClick={() => setFilters({ ...filters, status: card.status })}
                className={`group flex items-center gap-3 rounded-xl border bg-white p-4 text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-xl ${
                  isActive ? `border-transparent ring-2 ${card.ring}` : "border-slate-200 hover:border-blue-300"
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{card.label}</p>
                  {stats ? <p className="text-xl font-semibold text-slate-900">{countOf(card.status)}</p> : <div className="mt-1 h-6 w-8 animate-pulse rounded bg-slate-100" />}
                </div>
              </button>
            );
          })}
          <div className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:border-blue-300 hover:shadow-xl">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Acceptance</p>
              {stats ? <p className="text-xl font-semibold text-slate-900">{stats.acceptanceRate}%</p> : <div className="mt-1 h-6 w-8 animate-pulse rounded bg-slate-100" />}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative min-w-[240px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search estimate no, lead, phone or treatment" className={`${INPUT_STYLE} pl-9`} />
          </div>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            <option value="">All statuses</option>
            {ESTIMATE_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <button onClick={resetFilters} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100">
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-16 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : estimates.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <FileText className="h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-900">No estimates found</p>
            <p className="text-sm text-slate-500">Create one here or from a lead's details.</p>
          </div>
        ) : (
          <EstimateTable estimates={estimates} onView={setViewing} onEdit={setForm} onDelete={handleDelete} onSent={markSent} />
        )}
      </div>

      {viewing && (
        <EstimateDetails
          key={viewing._id}
          estimate={viewing}
          onClose={() => setViewing(null)}
          onEdit={(estimate) => {
            setViewing(null);
            setForm(estimate);
          }}
          onChanged={reload}
        />
      )}
      {form && <AddEstimate estimate={form._id ? form : null} onClose={() => setForm(null)} onSaved={afterSave} />}
    </div>
  );
}
