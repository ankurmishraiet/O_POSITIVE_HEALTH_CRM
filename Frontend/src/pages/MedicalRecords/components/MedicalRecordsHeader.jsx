// components/MedicalRecordsHeader.jsx
import { Search, UploadCloud } from "lucide-react";

export default function MedicalRecordsHeader({
  search,
  onSearchChange,
  onUploadClick,
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Medical Records</h1>
        <p className="mt-1 text-sm text-slate-500">
          View, search and manage patient reports, scans and summaries.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by patient, record ID or type"
            aria-label="Search medical records"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          onClick={onUploadClick}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2"
        >
          <UploadCloud className="h-4 w-4" />
          Upload record
        </button>
      </div>
    </header>
  );
}