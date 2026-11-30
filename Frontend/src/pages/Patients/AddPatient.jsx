import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { createPatient, updatePatient } from "../../services/PatientService";
import { BLOOD_GROUPS } from "./patientHelpers";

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

// Used for both adding and editing. For adding, "patient" is null.
export default function AddPatient({ patient, onClose, onSaved }) {
  const isEdit = !!patient;

  const [form, setForm] = useState({
    name: patient?.name || "",
    age: patient?.age ?? "",
    gender: patient?.gender || "",
    phone: patient?.phone || "",
    email: patient?.email || "",
    address: patient?.address || "",
    bloodGroup: patient?.bloodGroup || "",
    conditions: patient?.conditions || "",
    riskLevel: patient?.riskLevel || "Low",
    riskNote: patient?.riskNote || "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  // Close with the Esc key
  useEffect(() => {
    const closeOnEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEsc);
    return () => window.removeEventListener("keydown", closeOnEsc);
  }, [onClose]);

  const change = (key, value) => setForm({ ...form, [key]: value });

  // Returns an object like { name: "Name is required" }. Empty object means all good.
  const validate = () => {
    const found = {};
    if (!form.name.trim()) found.name = "Name is required";
    if (form.age !== "" && (form.age < 0 || form.age > 120)) found.age = "Age must be between 0 and 120";
    if (form.phone && !/^\d{10}$/.test(form.phone)) found.phone = "Phone number must be 10 digits";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email";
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
      const data = { ...form, age: form.age === "" ? null : Number(form.age) };
      if (isEdit) {
        await updatePatient(patient._id, data);
      } else {
        await createPatient(data);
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
          <h2 className="text-lg font-semibold text-slate-900">{isEdit ? "Edit Patient" : "Add New Patient"}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Full name *" error={errors.name}>
              <input value={form.name} onChange={(e) => change("name", e.target.value)} placeholder="Arjun Sharma" className={INPUT_STYLE} />
            </Field>
          </div>

          <Field label="Age" error={errors.age}>
            <input type="number" value={form.age} onChange={(e) => change("age", e.target.value)} placeholder="45" className={INPUT_STYLE} />
          </Field>

          <Field label="Gender">
            <select value={form.gender} onChange={(e) => change("gender", e.target.value)} className={INPUT_STYLE}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </Field>

          <Field label="Phone" error={errors.phone}>
            <input value={form.phone} onChange={(e) => change("phone", e.target.value)} placeholder="9876543210" className={INPUT_STYLE} />
          </Field>

          <Field label="Email" error={errors.email}>
            <input value={form.email} onChange={(e) => change("email", e.target.value)} placeholder="arjun@example.com" className={INPUT_STYLE} />
          </Field>

          <Field label="Blood group">
            <select value={form.bloodGroup} onChange={(e) => change("bloodGroup", e.target.value)} className={INPUT_STYLE}>
              <option value="">Select blood group</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </Field>

          <Field label="Risk level">
            <select value={form.riskLevel} onChange={(e) => change("riskLevel", e.target.value)} className={INPUT_STYLE}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </Field>

          <div className="sm:col-span-2">
            <Field label="Address">
              <input value={form.address} onChange={(e) => change("address", e.target.value)} placeholder="House no, street, city" className={INPUT_STYLE} />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Medical conditions">
              <textarea rows={2} value={form.conditions} onChange={(e) => change("conditions", e.target.value)} placeholder="Diabetes, hypertension" className={INPUT_STYLE} />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Risk note">
              <input value={form.riskNote} onChange={(e) => change("riskNote", e.target.value)} placeholder="High BP + Diabetic" className={INPUT_STYLE} />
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
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Patient"}
          </button>
        </div>
      </form>
    </div>
  );
}