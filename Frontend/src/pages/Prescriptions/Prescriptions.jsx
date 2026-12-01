import { useEffect, useState } from "react";
import { Search, FilePlus, FileX, AlertCircle } from "lucide-react";
import PrescriptionStats from "./components/PrescriptionStats";
import PrescriptionFilters from "./components/PrescriptionFilters";
import PrescriptionTable from "./components/PrescriptionTable";
import AddPrescription from "./AddPrescription";
import PrescriptionDetails from "./PrescriptionDetails";
import { getPrescriptions, deletePrescription } from "../../services/PrescriptionService";

const EMPTY_FILTERS = { search: "", status: "" };

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [viewing, setViewing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadPrescriptions = async () => {
    try {
      setPrescriptions(await getPrescriptions());
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    getPrescriptions()
      .then(setPrescriptions)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // The full list is loaded once. Search and status filter are applied here.
  const text = filters.search.trim().toLowerCase();
  const visible = prescriptions.filter((p) => {
    const matchesStatus = !filters.status || p.status === filters.status;
    const matchesSearch =
      !text || p.medicine.toLowerCase().includes(text) || (p.patient?.name || "").toLowerCase().includes(text);
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: prescriptions.length,
    pending: prescriptions.filter((p) => p.status === "Pending").length,
    issued: prescriptions.filter((p) => p.status === "Issued").length,
  };

  const changeFilter = (key, value) => setFilters({ ...filters, [key]: value });

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (prescription) => {
    setViewing(null);
    setEditing(prescription);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    loadPrescriptions();
  };

  const handleDelete = async (prescription) => {
    const sure = window.confirm(
      "Delete " + prescription.medicine + " prescribed to " + (prescription.patient?.name || "this patient") + "?"
    );
    if (!sure) return;

    try {
      await deletePrescription(prescription._id);
      setViewing(null);
      loadPrescriptions();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Prescriptions</h1>
            <p className="text-sm text-slate-500">
              {loading ? "Manage all prescriptions in one place" : stats.pending + " prescriptions waiting to be issued"}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={filters.search}
                onChange={(e) => changeFilter("search", e.target.value)}
                placeholder="Search patient or medicine"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
            >
              <FilePlus className="h-4 w-4" /> New Prescription
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={loadPrescriptions} className="font-medium underline hover:text-red-900">
              Try again
            </button>
          </div>
        )}

        <PrescriptionStats
          stats={loading ? null : stats}
          activeStatus={filters.status}
          onSelect={(status) => changeFilter("status", status)}
        />

        <PrescriptionFilters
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
            <p className="mt-3 font-medium text-slate-900">No prescriptions found</p>
            <p className="text-sm text-slate-500">Try a different search or add a new prescription.</p>
          </div>
        ) : (
          <PrescriptionTable prescriptions={visible} onView={setViewing} onEdit={openEdit} onDelete={handleDelete} />
        )}
      </div>

      {viewing && (
        <PrescriptionDetails
          prescription={viewing}
          onClose={() => setViewing(null)}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      )}

      {showForm && (
        <AddPrescription
          key={editing ? editing._id : "new"}
          prescription={editing}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}