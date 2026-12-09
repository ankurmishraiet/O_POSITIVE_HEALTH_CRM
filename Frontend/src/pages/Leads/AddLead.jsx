import { useState } from "react";
import FormModal, { Field } from "./components/FormModal";
import useSubmit from "./useSubmit";
import { createLead, updateLead } from "../../services/LeadService";
import { STATUSES, SOURCES, GENDERS, ASSIGN_METHODS, INPUT_STYLE } from "./leadHelpers";

const toForm = (lead) => ({
  name: lead?.name || "",
  phone: lead?.phone || "",
  email: lead?.email || "",
  age: lead?.age ?? "",
  gender: lead?.gender || "",
  city: lead?.city || "",
  treatment: lead?.treatment || "",
  source: lead?.source || "Walk-in",
  status: lead?.status || "New",
  expectedRevenue: lead?.expectedRevenue || "",
  lostReason: lead?.lostReason || "",
  notes: lead?.notes || "",
  assignedTo: lead?.assignedTo?._id || "",
  assignMethod: "",
});

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name is required";
  if (!/^\d{10}$/.test(form.phone)) errors.phone = "Enter a 10 digit phone number";
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter a valid email";
  if (form.age !== "" && (form.age < 0 || form.age > 120)) errors.age = "Age must be between 0 and 120";
  if (form.expectedRevenue < 0) errors.expectedRevenue = "Cannot be negative";
  if (form.status === "Lost" && !form.lostReason.trim()) errors.lostReason = "Add a reason";
  if (form.assignMethod === "Manual" && !form.assignedTo) errors.assignedTo = "Select a user";
  return errors;
}

// Used for both adding and editing. For adding, "lead" is null.
export default function AddLead({ lead, assignees, onClose, onSaved }) {
  const isEdit = !!lead;
  const [form, setForm] = useState(() => toForm(lead));
  const [errors, setErrors] = useState({});

  const save = (data) => (isEdit ? updateLead(lead._id, data) : createLead(data));
  const { saving, error, submit } = useSubmit(save, onSaved);

  // Converted is set only through "Convert to Patient"
  const statusOptions = lead?.status === "Converted" ? STATUSES : STATUSES.filter((s) => s !== "Converted");

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = () => {
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const { assignMethod, ...data } = form;
    data.age = data.age === "" ? undefined : Number(data.age);
    data.expectedRevenue = Number(data.expectedRevenue) || 0;

    if (!isEdit) {
      data.assignMethod = assignMethod || undefined;
      if (assignMethod !== "Manual") delete data.assignedTo;
    }
    submit(data);
  };

  return (
    <FormModal
      title={isEdit ? "Edit Lead" : "New Lead"}
      submitText={isEdit ? "Save Changes" : "Add Lead"}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit}
      size="max-w-2xl"
    >
      <Field label="Full name *" error={errors.name}>
        <input value={form.name} onChange={change("name")} placeholder="Aman Gupta" className={INPUT_STYLE} />
      </Field>
      <Field label="Phone *" error={errors.phone}>
        <input value={form.phone} onChange={change("phone")} inputMode="numeric" maxLength={10} placeholder="9876543210" className={INPUT_STYLE} />
      </Field>

      <Field label="Email" error={errors.email}>
        <input type="email" value={form.email} onChange={change("email")} placeholder="aman@example.com" className={INPUT_STYLE} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Age" error={errors.age}>
          <input type="number" min="0" max="120" value={form.age} onChange={change("age")} className={INPUT_STYLE} />
        </Field>
        <Field label="Gender">
          <select value={form.gender} onChange={change("gender")} className={INPUT_STYLE}>
            <option value="">Select</option>
            {GENDERS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="City">
        <input value={form.city} onChange={change("city")} placeholder="Lucknow" className={INPUT_STYLE} />
      </Field>
      <Field label="Treatment interested in">
        <input value={form.treatment} onChange={change("treatment")} placeholder="Knee Replacement" className={INPUT_STYLE} />
      </Field>

      <Field label="Source">
        <select value={form.source} onChange={change("source")} className={INPUT_STYLE}>
          {SOURCES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <Field label="Expected revenue (₹)" error={errors.expectedRevenue}>
        <input type="number" min="0" value={form.expectedRevenue} onChange={change("expectedRevenue")} placeholder="150000" className={INPUT_STYLE} />
      </Field>

      <Field label="Status">
        <select value={form.status} onChange={change("status")} disabled={lead?.status === "Converted"} className={INPUT_STYLE}>
          {statusOptions.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>

      {isEdit ? (
        <Field label="Assigned to (change to transfer)">
          <select value={form.assignedTo} onChange={change("assignedTo")} className={INPUT_STYLE}>
            <option value="">Unassigned</option>
            {assignees.map((user) => (
              <option key={user._id} value={user._id}>{user.name}</option>
            ))}
          </select>
        </Field>
      ) : (
        <Field label="Assign">
          <select value={form.assignMethod} onChange={change("assignMethod")} className={INPUT_STYLE}>
            <option value="">Leave unassigned</option>
            {ASSIGN_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
      )}

      {!isEdit && form.assignMethod === "Manual" && (
        <Field label="Assign to *" error={errors.assignedTo} className="sm:col-span-2">
          <select value={form.assignedTo} onChange={change("assignedTo")} className={INPUT_STYLE}>
            <option value="">Select user</option>
            {assignees.map((user) => (
              <option key={user._id} value={user._id}>{user.name}</option>
            ))}
          </select>
        </Field>
      )}

      {form.status === "Lost" && (
        <Field label="Reason for losing *" error={errors.lostReason} className="sm:col-span-2">
          <input value={form.lostReason} onChange={change("lostReason")} placeholder="Chose another hospital" className={INPUT_STYLE} />
        </Field>
      )}

      <Field label="Notes" className="sm:col-span-2">
        <textarea rows={2} value={form.notes} onChange={change("notes")} className={INPUT_STYLE} />
      </Field>
    </FormModal>
  );
}
