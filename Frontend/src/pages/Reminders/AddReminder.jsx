import { useState } from "react";
import FormModal, { Field } from "../Leads/components/FormModal";
import useSubmit from "../Leads/useSubmit";
import { createReminder, updateReminder } from "../../services/ReminderService";
import { INPUT_STYLE, toInputDateTime } from "../Leads/leadHelpers";

const inOneHour = () => Date.now() + 60 * 60 * 1000;

// Pass "reminder" to edit, or "lead" to create one for that lead
export default function AddReminder({ reminder, lead, onClose, onSaved }) {
  const isEdit = !!reminder;
  const [form, setForm] = useState(() => ({
    title: reminder?.title || (lead ? `Call ${lead.name}` : ""),
    message: reminder?.message || "",
    remindAt: toInputDateTime(reminder?.remindAt || inOneHour()),
    contactName: reminder?.contactName || lead?.name || "",
    phone: reminder?.phone || lead?.phone || "",
    sendWhatsApp: reminder?.sendWhatsApp || false,
  }));

  const save = (data) => (isEdit ? updateReminder(reminder._id, data) : createReminder(data));
  const { saving, error, setError, submit } = useSubmit(save, onSaved);

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const handleSubmit = () => {
    if (!form.title.trim()) return setError("Title is required");
    if (form.phone && !/^\d{10}$/.test(form.phone)) return setError("Enter a 10 digit phone number");
    if (form.sendWhatsApp && !form.phone) return setError("Add a phone number to send it on WhatsApp");

    submit({ ...form, remindAt: new Date(form.remindAt), lead: isEdit ? undefined : lead?._id });
  };

  return (
    <FormModal
      title={isEdit ? "Edit Reminder" : "New Reminder"}
      submitText={isEdit ? "Save" : "Add Reminder"}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <Field label="Title *" className="sm:col-span-2">
        <input value={form.title} onChange={change("title")} placeholder="Call about package price" className={INPUT_STYLE} />
      </Field>

      <Field label="Remind at *">
        <input type="datetime-local" value={form.remindAt} onChange={change("remindAt")} className={INPUT_STYLE} />
      </Field>
      <Field label="Contact name">
        <input value={form.contactName} onChange={change("contactName")} className={INPUT_STYLE} />
      </Field>

      <Field label="Phone">
        <input value={form.phone} onChange={change("phone")} inputMode="numeric" maxLength={10} placeholder="9876543210" className={INPUT_STYLE} />
      </Field>
      <label className="flex items-center gap-2 self-end rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 transition hover:border-blue-300 hover:bg-blue-50">
        <input type="checkbox" checked={form.sendWhatsApp} onChange={change("sendWhatsApp")} className="h-4 w-4 accent-emerald-600" />
        Send message on WhatsApp
      </label>

      <Field label="Message" className="sm:col-span-2">
        <textarea rows={3} value={form.message} onChange={change("message")} placeholder="Message for the notification and WhatsApp" className={INPUT_STYLE} />
      </Field>
    </FormModal>
  );
}
