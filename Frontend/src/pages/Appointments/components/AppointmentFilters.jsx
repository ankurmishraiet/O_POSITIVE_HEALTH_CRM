import { RotateCcw } from "lucide-react";
import { STATUSES, APPOINTMENT_TYPES, toInputDate } from "../appointmentHelpers";

const SELECT_STYLE =
  "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function AppointmentFilters({ filters, onChange, onReset, count }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select value={filters.status} onChange={(e) => onChange("status", e.target.value)} className={SELECT_STYLE}>
        <option value="">All statuses</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>

      <select value={filters.type} onChange={(e) => onChange("type", e.target.value)} className={SELECT_STYLE}>
        <option value="">All types</option>
        {APPOINTMENT_TYPES.map((type) => (
          <option key={type} value={type}>{type}</option>
        ))}
      </select>

      <input
        type="date"
        value={filters.date}
        onChange={(e) => onChange("date", e.target.value)}
        className={SELECT_STYLE}
      />

      <button
        onClick={() => onChange("date", toInputDate(new Date()))}
        className="rounded-lg px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-600 hover:text-white"
      >
        Today
      </button>

      <button
        onClick={onReset}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
      >
        <RotateCcw className="h-4 w-4" /> Reset
      </button>

      <p className="ml-auto text-sm text-slate-500">
        Showing <span className="font-semibold text-slate-900">{count}</span> appointments
      </p>
    </div>
  );
}