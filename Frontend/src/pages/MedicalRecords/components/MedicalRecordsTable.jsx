// components/MedicalRecordsTable.jsx
// Shows the list of records. It only displays data.
// When the user clicks a button, it calls a function given by the parent page:
//   onView(id), onDownload(record), onDelete(id)

import { Download, Eye, FileX, Trash2 } from "lucide-react";

// ----- Small helpers -----

// "Arjun Sharma" -> "AS"
function getInitials(name) {
  if (!name) return "?"; // no name, so no crash
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// "2026-05-20" -> "20 May 2026"
function formatDate(dateString) {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Badge colors for each status (same idea as Confirmed / Pending in the dashboard)
const STATUS_COLORS = {
  Reviewed: "bg-emerald-50 text-emerald-700",
  "Pending Review": "bg-amber-50 text-amber-700",
  Archived: "bg-slate-100 text-slate-600",
};

// ----- Small pieces of the table -----

function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || "bg-slate-100 text-slate-600";
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
      {status}
    </span>
  );
}

function IconButton({ label, onClick, hoverStyle, children }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-lg p-2 text-slate-400 transition-colors ${hoverStyle}`}
    >
      {children}
    </button>
  );
}

// Grey animated rows shown while data is loading
function LoadingRows() {
  return [1, 2, 3, 4, 5].map((n) => (
    <tr key={n} className="border-t border-slate-100">
      <td colSpan={6} className="px-5 py-4">
        <div className="h-8 animate-pulse rounded bg-slate-100" />
      </td>
    </tr>
  ));
}

// ----- Main component -----

export default function MedicalRecordsTable({
  records,
  loading,
  onView,
  onDownload,
  onDelete,
}) {
  const isEmpty = !loading && records.length === 0;

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="px-5 py-3">Patient</th>
              <th className="px-5 py-3">Record type</th>
              <th className="px-5 py-3">Doctor</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading && <LoadingRows />}

            {!loading &&
              records.map((record) => (
                <tr
                  key={record.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  {/* Patient: avatar + name + record ID */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                        {getInitials(record.patientName)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{record.patientName || "Unknown patient"}</p>
                        <p className="text-xs text-slate-500">
                          {record.id ? "MR-" + String(record.id).slice(-6).toUpperCase() : ""}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-slate-700">{record.recordType}</td>
                  <td className="px-5 py-4 text-slate-700">{record.doctorName}</td>
                  <td className="px-5 py-4 text-slate-700">{formatDate(record.date)}</td>

                  <td className="px-5 py-4">
                    <StatusBadge status={record.status} />
                  </td>

                  {/* Action buttons */}
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <IconButton
                        label="View record"
                        onClick={() => onView(record.id)}
                        hoverStyle="hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye className="h-4 w-4" />
                      </IconButton>

                      <IconButton
                        label="Download file"
                        onClick={() => onDownload(record)}
                        hoverStyle="hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Download className="h-4 w-4" />
                      </IconButton>

                      <IconButton
                        label="Delete record"
                        onClick={() => onDelete(record)}
                        hoverStyle="hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Shown when filters/search match nothing */}
      {isEmpty && (
        <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
          <FileX className="h-8 w-8 text-slate-300" />
          <p className="font-medium text-slate-700">No records found</p>
          <p className="text-sm text-slate-500">
            Try a different search or reset the filters.
          </p>
        </div>
      )}
    </section>
  );
}