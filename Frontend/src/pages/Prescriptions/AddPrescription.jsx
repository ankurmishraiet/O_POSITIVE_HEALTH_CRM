import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { createPrescription, updatePrescription } from "../../services/PrescriptionService";
import { getPatients } from "../../services/PatientService";
import { STATUSES } from "./prescriptionHelpers";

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

// Used for both adding and editing. For adding, "prescription" is null.
export default function AddPrescription({ prescription, onClose, onSaved }) {
  const isEdit = !!prescription;

  const [form, setForm] = useState({
    patient: prescription?.patient?._id || "",
    medicine: prescription?.medicine || "",
    dosage: prescription?.dosage || "",
    duration: prescription?.duration || "",
    status: prescription?.status || "Pending",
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

  // Returns an object like { medicine: "Medicine name is required" }. Empty object means all good.
  const validate = () => {
    const found = {};
    if (!form.patient) found.patient = "Select a patient";
    if (!form.medicine.trim()) found.medicine = "Medicine name is required";
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError("");
    try {
      if (isEdit) {
        await updatePrescription(prescription._id, form);
      } else {
        await createPrescription(form);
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
        className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{isEdit ? "Edit Prescription" : "New Prescription"}</h2>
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

          <div className="sm:col-span-2">
            <Field label="Medicine *" error={errors.medicine}>
              <input value={form.medicine} onChange={(e) => change("medicine", e.target.value)} placeholder="Metformin" className={INPUT_STYLE} />
            </Field>
          </div>

          <Field label="Dosage">
            <input value={form.dosage} onChange={(e) => change("dosage", e.target.value)} placeholder="500 mg twice a day" className={INPUT_STYLE} />
          </Field>

          <Field label="Duration">
            <input value={form.duration} onChange={(e) => change("duration", e.target.value)} placeholder="30 days" className={INPUT_STYLE} />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Status">
              <select value={form.status} onChange={(e) => change("status", e.target.value)} className={INPUT_STYLE}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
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
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Prescription"}
          </button>
        </div>
      </form>
    </div>
  );
}