import { RotateCcw, List, Columns3 } from "lucide-react";
import { SOURCES, STAGES, SCORE_LABELS } from "../leadHelpers";

const SELECT_STYLE =
  "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const VIEWS = [
  { id: "list", label: "List", icon: List },
  { id: "pipeline", label: "Pipeline", icon: Columns3 },
];

export default function LeadFilters({ filters, assignees, onChange, onReset, count, view, onViewChange }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select value={filters.source} onChange={(e) => onChange("source", e.target.value)} className={SELECT_STYLE}>
        <option value="">All sources</option>
        {SOURCES.map((source) => (
          <option key={source}>{source}</option>
        ))}
      </select>

      <select value={filters.stage} onChange={(e) => onChange("stage", e.target.value)} className={SELECT_STYLE}>
        <option value="">All stages</option>
        {STAGES.map((stage) => (
          <option key={stage}>{stage}</option>
        ))}
      </select>

      <select value={filters.score} onChange={(e) => onChange("score", e.target.value)} className={SELECT_STYLE}>
        <option value="">All scores</option>
        {SCORE_LABELS.map((label) => (
          <option key={label}>{label}</option>
        ))}
      </select>

      <select value={filters.assignedTo} onChange={(e) => onChange("assignedTo", e.target.value)} className={SELECT_STYLE}>
        <option value="">Everyone</option>
        <option value="unassigned">Unassigned</option>
        {assignees.map((user) => (
          <option key={user._id} value={user._id}>{user.name}</option>
        ))}
      </select>

      <button
        onClick={onReset}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
      >
        <RotateCcw className="h-4 w-4" /> Reset
      </button>

      <p className="ml-auto text-sm text-slate-500">
        Showing <span className="font-semibold text-slate-900">{count}</span> leads
      </p>

      <div className="flex rounded-lg border border-slate-200 bg-white p-1">
        {VIEWS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              view === id ? "bg-blue-600 text-white shadow" : "text-slate-500 hover:bg-blue-50 hover:text-blue-600"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>
    </div>
  );
}
