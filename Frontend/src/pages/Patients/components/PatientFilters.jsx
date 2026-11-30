import { RotateCcw } from "lucide-react";

const SELECT_STYLE =
  "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function PatientFilters({ filters, onChange, onReset, count }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select value={filters.riskLevel} onChange={(e) => onChange("riskLevel", e.target.value)} className={SELECT_STYLE}>
        <option value="">All risk levels</option>
        <option value="High">High risk</option>
        <option value="Medium">Medium risk</option>
        <option value="Low">Low risk</option>
      </select>

      <select value={filters.gender} onChange={(e) => onChange("gender", e.target.value)} className={SELECT_STYLE}>
        <option value="">All genders</option>
        <option value="Male">Male</option>
        <option value="Female">Female</option>
        <option value="Other">Other</option>
      </select>

      <button
        onClick={onReset}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
      >
        <RotateCcw className="h-4 w-4" /> Reset
      </button>

      <p className="ml-auto text-sm text-slate-500">
        Showing <span className="font-semibold text-slate-900">{count}</span> patients
      </p>
    </div>
  );
}