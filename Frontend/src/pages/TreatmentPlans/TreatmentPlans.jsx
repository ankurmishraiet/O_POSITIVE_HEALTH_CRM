import { useEffect, useState } from "react";
import { Search, ClipboardPlus, FileX, AlertCircle } from "lucide-react";
import TreatmentPlanStats from "./components/TreatmentPlanStats";
import TreatmentPlanFilters from "./components/TreatmentPlanFilters";
import TreatmentPlanTable from "./components/TreatmentPlanTable";
import AddTreatmentPlan from "./AddTreatmentPlan";
import TreatmentPlanDetails from "./TreatmentPlanDetails";
import { getTreatmentPlans, deleteTreatmentPlan } from "../../services/TreatmentPlanService";

const EMPTY_FILTERS = { search: "", status: "" };

export default function TreatmentPlans() {
  const [plans, setTreatmentPlans] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [viewing, setViewing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadTreatmentPlans = async () => {
    try {
      setTreatmentPlans(await getTreatmentPlans());
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    getTreatmentPlans()
      .then(setTreatmentPlans)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // The full list is loaded once. Search and status filter are applied here.
  const text = filters.search.trim().toLowerCase();
  const visible = plans.filter((plan) => {
    const matchesStatus = !filters.status || plan.status === filters.status;
    const matchesSearch = !text || (plan.title + " " + (plan.patient?.name || "")).toLowerCase().includes(text);
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: plans.length,
    active: plans.filter((p) => p.status === "Active").length,
    onHold: plans.filter((p) => p.status === "On Hold").length,
    completed: plans.filter((p) => p.status === "Completed").length,
  };

  const changeFilter = (key, value) => setFilters({ ...filters, [key]: value });

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (plan) => {
    setViewing(null);
    setEditing(plan);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    loadTreatmentPlans();
  };

  const handleDelete = async (plan) => {
    const sure = window.confirm("Delete the plan " + plan.title + " of " + (plan.patient?.name || "this patient") + "?");
    if (!sure) return;

    try {
      await deleteTreatmentPlan(plan._id);
      setViewing(null);
      loadTreatmentPlans();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Treatment Plans</h1>
            <p className="text-sm text-slate-500">
              {loading ? "Manage all treatment plans in one place" : stats.active + " active treatment plans"}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={filters.search}
                onChange={(e) => changeFilter("search", e.target.value)}
                placeholder="Search patient or plan"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
            >
              <ClipboardPlus className="h-4 w-4" /> New Plan
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={loadTreatmentPlans} className="font-medium underline hover:text-red-900">
              Try again
            </button>
          </div>
        )}

        <TreatmentPlanStats
          stats={loading ? null : stats}
          activeStatus={filters.status}
          onSelect={(status) => changeFilter("status", status)}
        />

        <TreatmentPlanFilters
          filters={filters}
          onChange={changeFilter}
          onReset={() => setFilters(EMPTY_FILTERS)}
          count={visible.length}
        />

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-16 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <FileX className="h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-900">No treatment plans found</p>
            <p className="text-sm text-slate-500">Try a different search or add a new plan.</p>
          </div>
        ) : (
          <TreatmentPlanTable plans={visible} onView={setViewing} onEdit={openEdit} onDelete={handleDelete} />
        )}
      </div>

      {viewing && (
        <TreatmentPlanDetails
          plan={viewing}
          onClose={() => setViewing(null)}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      )}

      {showForm && (
        <AddTreatmentPlan
          key={editing ? editing._id : "new"}
          plan={editing}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
