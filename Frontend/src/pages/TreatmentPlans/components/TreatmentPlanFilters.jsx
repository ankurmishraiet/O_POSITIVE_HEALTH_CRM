import { RotateCcw } from "lucide-react";
import { STATUSES } from "../treatmentPlanHelpers";

const SELECT_STYLE =
  "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function TreatmentPlanFilters({ filters, onChange, onReset, count }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select value={filters.status} onChange={(e) => onChange("status", e.target.value)} className={SELECT_STYLE}>
        <option value="">All statuses</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>

      <button
        onClick={onReset}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
      >
        <RotateCcw className="h-4 w-4" /> Reset
      </button>

      <p className="ml-auto text-sm text-slate-500">
        Showing <span className="font-semibold text-slate-900">{count}</span> treatment plans
      </p>
    </div>
  );
}
