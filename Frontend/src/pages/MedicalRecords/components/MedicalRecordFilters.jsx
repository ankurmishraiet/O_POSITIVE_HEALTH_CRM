// components/MedicalRecordFilters.jsx
// A row of dropdowns and date inputs.
// It does not store anything itself: the parent page keeps the filter values
// and we just call onChange(key, value) when the user picks something.

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  RECORD_TYPES,
  RECORD_STATUSES,
  getDoctorNames,
} from "../services/medicalRecordsService";

// Same look for every input, so we write it once
const inputStyle =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

const labelStyle = "mb-1 block text-xs font-medium text-slate-500";

export default function MedicalRecordFilters({ filters, onChange, onReset }) {
  const [doctors, setDoctors] = useState([]);

  // Load the doctor names once, when the component first appears
  useEffect(() => {
    getDoctorNames().then(setDoctors);
  }, []);

  return (
    <section
      aria-label="Filter records"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
        {/* Record type */}
        <div>
          <label htmlFor="filter-type" className={labelStyle}>Record type</label>
          <select
            id="filter-type"
            value={filters.recordType}
            onChange={(e) => onChange("recordType", e.target.value)}
            className={inputStyle}
          >
            <option value="">All types</option>
            {RECORD_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label htmlFor="filter-status" className={labelStyle}>Status</label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) => onChange("status", e.target.value)}
            className={inputStyle}
          >
            <option value="">All statuses</option>
            {RECORD_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {/* Doctor */}
        <div>
          <label htmlFor="filter-doctor" className={labelStyle}>Doctor</label>
          <select
            id="filter-doctor"
            value={filters.doctorName}
            onChange={(e) => onChange("doctorName", e.target.value)}
            className={inputStyle}
          >
            <option value="">All doctors</option>
            {doctors.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        {/* Date from */}
        <div>
          <label htmlFor="filter-from" className={labelStyle}>From date</label>
          <input
            id="filter-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChange("dateFrom", e.target.value)}
            className={inputStyle}
          />
        </div>

        {/* Date to */}
        <div>
          <label htmlFor="filter-to" className={labelStyle}>To date</label>
          <input
            id="filter-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChange("dateTo", e.target.value)}
            className={inputStyle}
          />
        </div>

        {/* Reset */}
        <button
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>
    </section>
  );
}