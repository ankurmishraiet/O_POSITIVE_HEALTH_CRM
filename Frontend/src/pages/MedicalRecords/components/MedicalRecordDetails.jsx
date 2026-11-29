// components/MedicalRecordDetails.jsx
// A drawer that opens from the right side and shows one record in full.
//
// How it works:
//  - The parent page gives us a recordId. If it is null, the drawer is closed.
//  - When recordId changes, we ask the service for that record.
//  - onClose() tells the parent to set recordId back to null.

import { useEffect, useState } from "react";
import { Download, FileText, X } from "lucide-react";
import { getMedicalRecordById } from "../services/medicalRecordsService";

// ----- Small helpers -----

function getInitials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

const STATUS_COLORS = {
  Reviewed: "bg-emerald-50 text-emerald-700",
  "Pending Review": "bg-amber-50 text-amber-700",
  Archived: "bg-slate-100 text-slate-600",
};

// One "label + value" row, used in the details section
function InfoRow({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm font-medium text-slate-900">{children}</dd>
    </div>
  );
}

// Grey placeholder shown while the record is loading
function LoadingState() {
  return (
    <div className="space-y-4 p-6">
      <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
      <div className="h-40 animate-pulse rounded-lg bg-slate-100" />
      <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
    </div>
  );
}

// ----- Main component -----

export default function MedicalRecordDetails({ recordId, onClose, onDownload }) {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load the record whenever a new recordId is given
  useEffect(() => {
    if (!recordId) return;

    let ignore = false; // stops an old request from overwriting a newer one
    setLoading(true);
    setError("");
    setRecord(null);

    getMedicalRecordById(recordId)
      .then((data) => {
        if (!ignore) setRecord(data);
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [recordId]);

  // Close the drawer when the Escape key is pressed
  useEffect(() => {
    if (!recordId) return;
    const handleKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [recordId, onClose]);

  // No recordId means the drawer is closed, so show nothing
  if (!recordId) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Dark background. Clicking it closes the drawer */}
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />

      {/* The drawer itself */}
      <aside
        role="dialog"
        aria-label="Medical record details"
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Record details</h2>
            <p className="text-xs text-slate-500">{recordId}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading && <LoadingState />}

          {error && (
            <p className="m-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>
          )}

          {record && (
            <div className="space-y-6 p-6">
              {/* Patient */}
              <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                  {getInitials(record.patientName)}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{record.patientName}</p>
                  <p className="text-sm text-slate-500">Patient ID: {record.patientId}</p>
                </div>
              </div>

              {/* Record information */}
              <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
                <InfoRow label="Record type">{record.recordType}</InfoRow>
                <InfoRow label="Doctor">{record.doctorName}</InfoRow>
                <InfoRow label="Date">{formatDate(record.date)}</InfoRow>
                <InfoRow label="Status">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[record.status]}`}
                  >
                    {record.status}
                  </span>
                </InfoRow>
              </dl>

              {/* Notes */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-900">Doctor's notes</h3>
                <p className="rounded-xl border border-slate-200 p-4 text-sm leading-relaxed text-slate-700">
                  {record.notes || "No notes added for this record."}
                </p>
              </div>

              {/* Attached file */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-900">Attached file</h3>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{record.fileName}</p>
                    <p className="text-xs text-slate-500">{record.fileSize}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom buttons */}
        {record && (
          <div className="flex gap-3 border-t border-slate-200 px-6 py-4">
            <button
              onClick={() => onDownload(record)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Download className="h-4 w-4" />
              Download file
            </button>
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}