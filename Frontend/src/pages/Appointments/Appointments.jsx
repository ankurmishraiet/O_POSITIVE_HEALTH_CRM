import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, CalendarPlus, CalendarX, AlertCircle } from "lucide-react";
import AppointmentStats from "./components/AppointmentStats";
import AppointmentFilters from "./components/AppointmentFilters";
import AppointmentCard from "./components/AppointmentCard";
import AddAppointments from "./AddAppointments";
import AppointmentsDetails from "./AppointmentsDetails";
import {
  getAppointments,
  getAppointmentStats,
  deleteAppointment,
} from "../../services/AppointmentService";
import { formatDate } from "./appointmentHelpers";

const EMPTY_FILTERS = { search: "", status: "", type: "", date: "" };

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  // The Dashboard calendar opens this page with ?date=2026-12-04
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, date: searchParams.get("date") || "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [viewing, setViewing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      setAppointments(await getAppointments(filters));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Small delay so the list is not reloaded on every key typed in the search box
  useEffect(() => {
    const timer = setTimeout(loadAppointments, 300);
    return () => clearTimeout(timer);
  }, [loadAppointments]);

  useEffect(() => {
    getAppointmentStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  const changeFilter = (key, value) => setFilters({ ...filters, [key]: value });

  const refresh = () => {
    loadAppointments();
    getAppointmentStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  };

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (appointment) => {
    setViewing(null);
    setEditing(appointment);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    refresh();
  };

  const handleDelete = async (appointment) => {
    const sure = window.confirm(
      "Delete the appointment of " + (appointment.patient?.name || "this patient") + " on " + formatDate(appointment.date) + "?"
    );
    if (!sure) return;

    try {
      await deleteAppointment(appointment._id);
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
            <h1 className="text-2xl font-semibold text-slate-900">Appointments</h1>
            <p className="text-sm text-slate-500">
              {stats ? stats.today + " appointments today" : "Manage all your appointments in one place"}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={filters.search}
                onChange={(e) => changeFilter("search", e.target.value)}
                placeholder="Search by patient name"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
            >
              <CalendarPlus className="h-4 w-4" /> New Appointment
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

        <AppointmentStats stats={stats} activeStatus={filters.status} onSelect={(status) => changeFilter("status", status)} />

        <AppointmentFilters
          filters={filters}
          onChange={changeFilter}
          onReset={() => setFilters(EMPTY_FILTERS)}
          count={appointments.length}
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <CalendarX className="h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-900">No appointments found</p>
            <p className="text-sm text-slate-500">Try a different filter or book a new appointment.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {appointments.map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointment={appointment}
                onView={setViewing}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {viewing && (
        <AppointmentsDetails
          appointment={viewing}
          onClose={() => setViewing(null)}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      )}

      {showForm && (
        <AddAppointments
          key={editing ? editing._id : "new"}
          appointment={editing}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}