import { useState } from "react";
import FormModal, { Field } from "./components/FormModal";
import useSubmit from "./useSubmit";
import { convertLead } from "../../services/LeadService";
import { GENDERS, INPUT_STYLE, toInputDate } from "./leadHelpers";
import { BLOOD_GROUPS } from "../Patients/patientHelpers";
import { APPOINTMENT_TYPES } from "../Appointments/appointmentHelpers";

const DAY = 24 * 60 * 60 * 1000;

const toForm = (lead) => ({
  name: lead.name,
  phone: lead.phone,
  email: lead.email || "",
  age: lead.age ?? "",
  gender: lead.gender || "",
  bloodGroup: "",
  address: lead.city || "",
  conditions: lead.treatment || "",
  bookAppointment: true,
  date: toInputDate(Date.now() + DAY),
  time: "10:00",
  type: APPOINTMENT_TYPES[0],
  notes: lead.treatment ? `Enquiry for ${lead.treatment}` : "",
});

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name is required";
  if (!/^\d{10}$/.test(form.phone)) errors.phone = "Enter a 10 digit phone number";
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter a valid email";
  if (form.age !== "" && (form.age < 0 || form.age > 120)) errors.age = "Age must be between 0 and 120";
  if (form.bookAppointment) {
    if (!form.date || form.date < toInputDate()) errors.date = "Choose today or a future date";
    if (!form.time) errors.time = "Choose a time";
  }
  return errors;
}

// Creates the patient (or links one with the same phone) and can book the first appointment
export default function ConvertLead({ lead, onClose, onSaved }) {
  const [form, setForm] = useState(() => toForm(lead));
  const [errors, setErrors] = useState({});
  const { saving, error, submit } = useSubmit((data) => convertLead(lead._id, data), onSaved);

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const handleSubmit = () => {
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const { bookAppointment, date, time, type, notes, ...patient } = form;
    patient.age = patient.age === "" ? undefined : Number(patient.age);
    submit({ patient, appointment: bookAppointment ? { date, time, type, notes } : null });
  };

  return (
    <FormModal title="Convert to Patient" submitText="Convert" saving={saving} error={error} onClose={onClose} onSubmit={handleSubmit} size="max-w-2xl">
      <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700 sm:col-span-2">
        If a patient with this phone already exists, the lead is linked to that patient instead of creating a new one.
      </p>

      <Field label="Full name *" error={errors.name}>
        <input value={form.name} onChange={change("name")} className={INPUT_STYLE} />
      </Field>
      <Field label="Phone *" error={errors.phone}>
        <input value={form.phone} onChange={change("phone")} inputMode="numeric" maxLength={10} className={INPUT_STYLE} />
      </Field>

      <Field label="Email" error={errors.email}>
        <input type="email" value={form.email} onChange={change("email")} className={INPUT_STYLE} />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Age" error={errors.age}>
          <input type="number" min="0" max="120" value={form.age} onChange={change("age")} className={INPUT_STYLE} />
        </Field>
        <Field label="Gender">
          <select value={form.gender} onChange={change("gender")} className={INPUT_STYLE}>
            <option value="">-</option>
            {GENDERS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
        <Field label="Blood">
          <select value={form.bloodGroup} onChange={change("bloodGroup")} className={INPUT_STYLE}>
            <option value="">-</option>
            {BLOOD_GROUPS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Address">
        <input value={form.address} onChange={change("address")} className={INPUT_STYLE} />
      </Field>
      <Field label="Condition / treatment">
        <input value={form.conditions} onChange={change("conditions")} className={INPUT_STYLE} />
      </Field>

      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 sm:col-span-2">
        <input type="checkbox" checked={form.bookAppointment} onChange={change("bookAppointment")} className="h-4 w-4 accent-blue-600" />
        Book the first appointment now
      </label>

      {form.bookAppointment && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date *" error={errors.date}>
              <input type="date" min={toInputDate()} value={form.date} onChange={change("date")} className={INPUT_STYLE} />
            </Field>
            <Field label="Time *" error={errors.time}>
              <input type="time" value={form.time} onChange={change("time")} className={INPUT_STYLE} />
            </Field>
          </div>
          <Field label="Type">
            <select value={form.type} onChange={change("type")} className={INPUT_STYLE}>
              {APPOINTMENT_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Appointment notes" className="sm:col-span-2">
            <input value={form.notes} onChange={change("notes")} className={INPUT_STYLE} />
          </Field>
        </>
      )}
    </FormModal>
  );
}
