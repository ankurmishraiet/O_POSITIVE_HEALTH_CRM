import { useEffect, useState } from "react";
import { Search, FilePlus, FileX, AlertCircle } from "lucide-react";
import LabReportStats from "./components/LabReportStats";
import LabReportFilters from "./components/LabReportFilters";
import LabReportTable from "./components/LabReportTable";
import AddLabReport from "./AddLabReport";
import LabReportDetails from "./LabReportDetails";
import { getLabReports, deleteLabReport } from "../../services/LabReportService";

const EMPTY_FILTERS = { search: "", status: "" };

export default function LabReports() {
  const [reports, setLabReports] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [viewing, setViewing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadLabReports = async () => {
    try {
      setLabReports(await getLabReports());
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    getLabReports()
      .then(setLabReports)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // The full list is loaded once. Search and status filter are applied here.
  const text = filters.search.trim().toLowerCase();
  const visible = reports.filter((report) => {
    const matchesStatus = !filters.status || report.status === filters.status;
    const matchesSearch = !text || (report.testName + " " + (report.patient?.name || "")).toLowerCase().includes(text);
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: reports.length,
    pending: reports.filter((r) => r.status === "Pending Review").length,
    reviewed: reports.filter((r) => r.status === "Reviewed").length,
  };

  const changeFilter = (key, value) => setFilters({ ...filters, [key]: value });

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (report) => {
    setViewing(null);
    setEditing(report);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    loadLabReports();
  };

  const handleDelete = async (report) => {
    const sure = window.confirm("Delete " + report.testName + " report of " + (report.patient?.name || "this patient") + "?");
    if (!sure) return;

    try {
      await deleteLabReport(report._id);
      setViewing(null);
      loadLabReports();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Lab Reports</h1>
            <p className="text-sm text-slate-500">
              {loading ? "Manage all lab reports in one place" : stats.pending + " reports pending review"}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={filters.search}
                onChange={(e) => changeFilter("search", e.target.value)}
                placeholder="Search patient or test"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
            >
              <FilePlus className="h-4 w-4" /> New Report
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={loadLabReports} className="font-medium underline hover:text-red-900">
              Try again
            </button>
          </div>
        )}

        <LabReportStats
          stats={loading ? null : stats}
          activeStatus={filters.status}
          onSelect={(status) => changeFilter("status", status)}
        />

        <LabReportFilters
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
            <p className="mt-3 font-medium text-slate-900">No lab reports found</p>
            <p className="text-sm text-slate-500">Try a different search or add a new lab report.</p>
          </div>
        ) : (
          <LabReportTable reports={visible} onView={setViewing} onEdit={openEdit} onDelete={handleDelete} />
        )}
      </div>

      {viewing && (
        <LabReportDetails
          report={viewing}
          onClose={() => setViewing(null)}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      )}

      {showForm && (
        <AddLabReport
          key={editing ? editing._id : "new"}
          report={editing}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
