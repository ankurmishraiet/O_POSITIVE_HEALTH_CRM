import { useCallback, useEffect, useState } from "react";
import { Search, UserPlus, UserX, AlertCircle } from "lucide-react";
import PatientStats from "./components/PatientStats";
import PatientFilters from "./components/PatientFilters";
import PatientCard from "./components/PatientCard";
import AddPatient from "./AddPatient";
import PatientDetails from "./PatientDetails";
import { getPatients, getPatientStats, deletePatient } from "../../services/PatientService";

const EMPTY_FILTERS = { search: "", riskLevel: "", gender: "" };

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [viewing, setViewing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadPatients = useCallback(async () => {
    setLoading(true);
    try {
      setPatients(await getPatients(filters));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Small delay so the list is not reloaded on every key typed in the search box
  useEffect(() => {
    const timer = setTimeout(loadPatients, 300);
    return () => clearTimeout(timer);
  }, [loadPatients]);

  useEffect(() => {
    getPatientStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  const changeFilter = (key, value) => setFilters({ ...filters, [key]: value });

  const refresh = () => {
    loadPatients();
    getPatientStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  };

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (patient) => {
    setViewing(null);
    setEditing(patient);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    refresh();
  };

  const handleDelete = async (patient) => {
    const sure = window.confirm(
      "Delete " + patient.name + "? Their appointments, prescriptions and records will also be deleted."
    );
    if (!sure) return;

    try {
      await deletePatient(patient._id);
      setViewing(null);
      refresh();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Patients</h1>
            <p className="text-sm text-slate-500">
              {stats ? stats.newThisMonth + " new patients this month" : "Manage all your patients in one place"}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={filters.search}
                onChange={(e) => changeFilter("search", e.target.value)}
                placeholder="Search name, phone or email"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
            >
              <UserPlus className="h-4 w-4" /> Add Patient
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={refresh} className="font-medium underline hover:text-red-900">
              Try again
            </button>
          </div>
        )}

        <PatientStats stats={stats} activeRisk={filters.riskLevel} onSelect={(risk) => changeFilter("riskLevel", risk)} />

        <PatientFilters
          filters={filters}
          onChange={changeFilter}
          onReset={() => setFilters(EMPTY_FILTERS)}
          count={patients.length}
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-60 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : patients.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <UserX className="h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-900">No patients found</p>
            <p className="text-sm text-slate-500">Try a different search or add a new patient.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4">
            {patients.map((patient) => (
              <PatientCard
                key={patient._id}
                patient={patient}
                onView={setViewing}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {viewing && (
        <PatientDetails patient={viewing} onClose={() => setViewing(null)} onEdit={openEdit} onDelete={handleDelete} />
      )}

      {showForm && (
        <AddPatient
          key={editing ? editing._id : "new"}
          patient={editing}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}