// MedicalRecords.jsx
// Main page: owns the state, loads data through the service,
// and passes everything down to the child components.

import { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

import MedicalRecordsHeader from "./components/MedicalRecordsHeader";
import MedicalRecordsStats from "./components/MedicalRecordsStats";
import MedicalRecordFilters from "./components/MedicalRecordFilters";
import MedicalRecordsTable from "./components/MedicalRecordsTable";
import MedicalRecordDetails from "./components/MedicalRecordDetails";
import UploadMedicalRecord from "./components/UploadMedicalRecord";
import {
  getMedicalRecords,
  getMedicalRecordStats,
  deleteMedicalRecord,
  downloadMedicalRecordFile,
} from "./services/medicalRecordsService";

const EMPTY_FILTERS = {
  search: "",
  recordType: "",
  status: "",
  doctorName: "",
  dateFrom: "",
  dateTo: "",
};

export default function MedicalRecords() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const [loadingRecords, setLoadingRecords] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState("");

  // Used by later steps (details drawer + upload modal)
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [showUpload, setShowUpload] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      setStats(await getMedicalRecordStats());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadRecords = useCallback(async () => {
    setLoadingRecords(true);
    try {
      setRecords(await getMedicalRecords(filters));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingRecords(false);
    }
  }, [filters]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Re-fetch when filters change. Small delay so typing in search doesn't fire on every key.
  useEffect(() => {
    const timer = setTimeout(loadRecords, 250);
    return () => clearTimeout(timer);
  }, [loadRecords]);

  const updateFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const resetFilters = () => setFilters(EMPTY_FILTERS);

  // Call after upload or delete so the list and stats stay in sync
  const refreshAll = () => {
    loadRecords();
    loadStats();
  };

  // Ask first, then delete, then reload the list and stats
 const handleDelete = async (record) => {
  const confirmed = window.confirm(
    `Delete the ${record.recordType} for ${record.patientName}? This cannot be undone.`
  );
  if (!confirmed) return;

  try {
    await deleteMedicalRecord(record.id);
    refreshAll();
  } catch (e) {
    console.log("DELETE ERROR:", e.message);   // new
    window.alert("Delete failed: " + e.message); // new
    setError(e.message);
  }
};

  // Opens the file from the backend in a new tab
  const handleDownload = async (record) => {
    try {
      await downloadMedicalRecordFile(record.id);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <MedicalRecordsHeader
          search={filters.search}
          onSearchChange={(value) => updateFilter("search", value)}
          onUploadClick={() => setShowUpload(true)}
        />

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button
              onClick={refreshAll}
              className="font-medium underline underline-offset-2 hover:text-red-900"
            >
              Try again
            </button>
          </div>
        )}

        <MedicalRecordsStats stats={stats} loading={loadingStats} />

        <MedicalRecordFilters
          filters={filters}
          onChange={updateFilter}
          onReset={resetFilters}
        />

        <MedicalRecordsTable
          records={records}
          loading={loadingRecords}
          onView={setSelectedRecordId}
          onDownload={handleDownload}
          onDelete={handleDelete}
        />

        <MedicalRecordDetails
          recordId={selectedRecordId}
          onClose={() => setSelectedRecordId(null)}
          onDownload={handleDownload}
        />
        <UploadMedicalRecord
          open={showUpload}
          onClose={() => setShowUpload(false)}
          onUploaded={refreshAll}
        />
      </div>
    </div>
  );
}