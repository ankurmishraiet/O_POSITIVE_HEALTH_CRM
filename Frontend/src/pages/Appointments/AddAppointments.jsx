import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { createAppointment, updateAppointment } from "../../services/AppointmentService";
import { getPatients } from "../../services/PatientService";
import { APPOINTMENT_TYPES, STATUSES, QUEUE_STATUSES, toInputDate } from "./appointmentHelpers";

const INPUT_STYLE =
  "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

// Used for both booking and editing. For booking, "appointment" is null.
export default function AddAppointments({ appointment, onClose, onSaved }) {
  const isEdit = !!appointment;

  const [form, setForm] = useState({
    patient: appointment?.patient?._id || "",
    date: appointment ? toInputDate(appointment.date) : toInputDate(new Date()),
    time: appointment?.time || "",
    type: appointment?.type || "Consultation",
    status: appointment?.status || "Pending",
    queueStatus: appointment?.queueStatus || "Waiting",
    waitMinutes: appointment?.waitMinutes ?? 0,
    notes: appointment?.notes || "",
  });
  const [patients, setPatients] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getPatients()
      .then(setPatients)
      .catch((error) => setServerError(error.message));
  }, []);

  // Close with the Esc key
  useEffect(() => {
    const closeOnEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEsc);
    return () => window.removeEventListener("keydown", closeOnEsc);
  }, [onClose]);

  const change = (key, value) => setForm({ ...form, [key]: value });

  // Returns an object like { time: "Time is required" }. Empty object means all good.
  const validate = () => {
    const found = {};
    if (!form.patient) found.patient = "Select a patient";
    if (!form.date) found.date = "Date is required";
    if (!form.time) found.time = "Time is required";
    if (Number(form.waitMinutes) < 0) found.waitMinutes = "Wait time cannot be negative";
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // The input gives text, the backend needs a number
    const data = { ...form, waitMinutes: Number(form.waitMinutes) || 0 };

    setSaving(true);
    setServerError("");
    try {
      if (isEdit) {
        await updateAppointment(appointment._id, data);
      } else {
        await createAppointment(data);
      }
      onSaved();
    } catch (error) {
      setServerError(error.message);
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{isEdit ? "Edit Appointment" : "New Appointment"}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Patient *" error={errors.patient}>
              <select value={form.patient} onChange={(e) => change("patient", e.target.value)} className={INPUT_STYLE}>
                <option value="">Select patient</option>
                {patients.map((patient) => (
                  <option key={patient._id} value={patient._id}>{patient.name}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Date *" error={errors.date}>
            <input type="date" value={form.date} onChange={(e) => change("date", e.target.value)} className={INPUT_STYLE} />
          </Field>

          <Field label="Time *" error={errors.time}>
            <input type="time" value={form.time} onChange={(e) => change("time", e.target.value)} className={INPUT_STYLE} />
          </Field>

          <Field label="Type">
            <select value={form.type} onChange={(e) => change("type", e.target.value)} className={INPUT_STYLE}>
              {APPOINTMENT_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </Field>

          <Field label="Status">
            <select value={form.status} onChange={(e) => change("status", e.target.value)} className={INPUT_STYLE}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </Field>

          <Field label="Queue status">
            <select value={form.queueStatus} onChange={(e) => change("queueStatus", e.target.value)} className={INPUT_STYLE}>
              {QUEUE_STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </Field>

          <Field label="Wait time (minutes)" error={errors.waitMinutes}>
            <input
              type="number"
              min="0"
              value={form.waitMinutes}
              onChange={(e) => change("waitMinutes", e.target.value)}
              className={INPUT_STYLE}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Notes">
              <textarea rows={3} value={form.notes} onChange={(e) => change("notes", e.target.value)} placeholder="Reason for visit, symptoms, etc." className={INPUT_STYLE} />
            </Field>
          </div>

          {serverError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{serverError}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:opacity-60"
          >
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Book Appointment"}
          </button>
        </div>
      </form>
    </div>
  );
}