import { Clock, CalendarDays, Stethoscope, Phone, Eye, Pencil, Trash2 } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { getInitials } from "../../Patients/patientHelpers";
import { QUEUE_STYLES, formatDate, formatTime } from "../appointmentHelpers";

const BAR_COLORS = { Confirmed: "bg-emerald-500", Pending: "bg-amber-500", Cancelled: "bg-red-500" };

export default function AppointmentCard({ appointment, onView, onEdit, onDelete }) {
  const patientName = appointment.patient?.name || "Unknown patient";

  // Stops the click from also opening the details when a button is pressed
  const press = (action) => (e) => {
    e.stopPropagation();
    action(appointment);
  };

  return (
    <article
      onClick={() => onView(appointment)}
      className="group relative cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:scale-[1.03] hover:border-blue-400 hover:shadow-2xl"
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${BAR_COLORS[appointment.status]} transition-all duration-300 group-hover:h-1.5`} />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-blue-700 transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white">
          <Clock className="h-4 w-4" />
          <span className="text-sm font-semibold">{formatTime(appointment.time)}</span>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
          {getInitials(patientName)}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-900 transition-colors group-hover:text-blue-600">{patientName}</h3>
          <p className="text-xs text-slate-500">
            {[appointment.patient?.age ? appointment.patient.age + " yrs" : "", appointment.patient?.gender].filter(Boolean).join(" · ") || "Details not added"}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-500" />
          {formatDate(appointment.date)}
        </p>
        <p className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-emerald-500" />
          {appointment.type}
        </p>
        <p className="flex items-center gap-2">
          <Phone className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-500" />
          {appointment.patient?.phone || "No phone"}
        </p>
      </div>

      <div className="mt-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${QUEUE_STYLES[appointment.queueStatus]}`}>
          {appointment.queueStatus}
        </span>
      </div>

      <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
        <button onClick={press(onView)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-2 text-xs font-medium text-slate-600 transition hover:bg-blue-600 hover:text-white">
          <Eye className="h-3.5 w-3.5" /> View
        </button>
        <button onClick={press(onEdit)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-2 text-xs font-medium text-slate-600 transition hover:bg-emerald-600 hover:text-white">
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
        <button onClick={press(onDelete)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-2 text-xs font-medium text-slate-600 transition hover:bg-red-600 hover:text-white">
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>
    </article>
  );
}