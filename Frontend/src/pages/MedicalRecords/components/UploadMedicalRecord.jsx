// components/UploadMedicalRecord.jsx
// A popup form to add a new medical record.
//
// How it works:
//  - The parent page gives us open (true/false).
//  - We keep every form value in one object called "form".
//  - On Save we check the values (validate), send them to the service,
//    then call onUploaded() so the parent reloads the table and the stats.

import { useEffect, useState } from "react";
import { CheckCircle2, FileText, UploadCloud, X } from "lucide-react";
import { RECORD_TYPES, uploadMedicalRecord } from "../services/medicalRecordsService";

// ----- Settings -----
const MAX_FILE_MB = 10;
const ALLOWED_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];

const today = () => new Date().toISOString().slice(0, 10); // "2026-05-20"

// What an empty form looks like
const EMPTY_FORM = {
  patientName: "",
  patientId: "",
  recordType: "",
  doctorName: "",
  date: today(),
  notes: "",
  file: null,
};

// Same look for all inputs
const inputStyle =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

// A label + input + error message, so we don't repeat this for every field
function Field({ label, error, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

// ----- Main component -----

export default function UploadMedicalRecord({ open, onClose, onUploaded }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [dragging, setDragging] = useState(false);

  // Start with a clean form every time the popup opens
  useEffect(() => {
    if (open) {
      setForm({ ...EMPTY_FORM, date: today() });
      setErrors({});
      setSubmitError("");
    }
  }, [open]);

  // Close with the Escape key
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => e.key === "Escape" && !saving && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, saving, onClose]);

  if (!open) return null;

  // Update one field, and clear its error message
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Check the chosen file (type and size) and save it in the form
  const chooseFile = (file) => {
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, file: "Please choose a PDF, JPG or PNG file." }));
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, file: `File is too large. Maximum size is ${MAX_FILE_MB} MB.` }));
      return;
    }
    setField("file", file);
  };

  // Returns an object like { patientName: "Enter the patient's name." }
  // If the object is empty, the form is valid.
  const validate = () => {
    const found = {};
    if (!form.patientName.trim()) found.patientName = "Enter the patient's name.";
    if (!form.patientId.trim()) found.patientId = "Enter the patient ID.";
    if (!form.recordType) found.recordType = "Choose a record type.";
    if (!form.doctorName.trim()) found.doctorName = "Enter the doctor's name.";
    if (!form.date) found.date = "Choose a date.";
    if (!form.file) found.file = "Attach a file.";
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return; // stop if something is wrong

    setSaving(true);
    setSubmitError("");
    try {
      await uploadMedicalRecord(form);
      onUploaded(); // parent reloads the list
      onClose();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark background */}
      <div
        className="absolute inset-0 bg-slate-900/40"
        onClick={() => !saving && onClose()}
      />

      {/* The popup */}
      <div
        role="dialog"
        aria-label="Upload medical record"
        className="relative flex max-h-[90vh] w-full max-w-xl flex-col rounded-2xl bg-white shadow-xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Upload medical record</h2>
            <p className="text-xs text-slate-500">PDF, JPG or PNG, up to {MAX_FILE_MB} MB</p>
          </div>
          <button
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Patient name" error={errors.patientName}>
                <input
                  value={form.patientName}
                  onChange={(e) => setField("patientName", e.target.value)}
                  placeholder="e.g. Arjun Sharma"
                  className={inputStyle}
                />
              </Field>

              <Field label="Patient ID" error={errors.patientId}>
                <input
                  value={form.patientId}
                  onChange={(e) => setField("patientId", e.target.value)}
                  placeholder="e.g. P-201"
                  className={inputStyle}
                />
              </Field>

              <Field label="Record type" error={errors.recordType}>
                <select
                  value={form.recordType}
                  onChange={(e) => setField("recordType", e.target.value)}
                  className={inputStyle}
                >
                  <option value="">Choose a type</option>
                  {RECORD_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </Field>

              <Field label="Record date" error={errors.date}>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setField("date", e.target.value)}
                  className={inputStyle}
                />
              </Field>
            </div>

            <Field label="Doctor" error={errors.doctorName}>
              <input
                value={form.doctorName}
                onChange={(e) => setField("doctorName", e.target.value)}
                placeholder="e.g. Dr. Rohan Mehta"
                className={inputStyle}
              />
            </Field>

            <Field label="Notes (optional)">
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
                placeholder="Anything the doctor should know about this record"
                className={inputStyle}
              />
            </Field>

            {/* File picker + drag and drop area */}
            <Field label="File" error={errors.file}>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  chooseFile(e.dataTransfer.files[0]);
                }}
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                  dragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
                }`}
              >
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => chooseFile(e.target.files[0])}
                  className="sr-only"
                />

                {form.file ? (
                  <>
                    <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                    <p className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                      <FileText className="h-4 w-4 text-slate-400" />
                      {form.file.name}
                    </p>
                    <p className="text-xs text-slate-500">Click to choose a different file</p>
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-7 w-7 text-slate-400" />
                    <p className="text-sm text-slate-700">
                      <span className="font-medium text-blue-600">Choose a file</span> or drag it here
                    </p>
                  </>
                )}
              </label>
            </Field>

            {submitError && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {submitError}
              </p>
            )}
          </div>

          {/* Bottom buttons */}
          <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}