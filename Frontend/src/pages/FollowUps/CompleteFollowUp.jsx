import { useState } from "react";
import FormModal, { Field } from "../Leads/components/FormModal";
import useSubmit from "../Leads/useSubmit";
import { completeFollowUp } from "../../services/FollowUpService";
import { INPUT_STYLE } from "../Leads/leadHelpers";

// Only these can be set from here. Lost and Converted need the lead page.
const LEAD_STATUS_OPTIONS = ["Contacted", "Interested", "Not Interested"];

export default function CompleteFollowUp({ followUp, onClose, onSaved }) {
  const [form, setForm] = useState({ outcome: "", leadStatus: "", nextDate: "" });
  const { saving, error, setError, submit } = useSubmit((data) => completeFollowUp(followUp._id, data), onSaved);

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = () => {
    if (!form.outcome.trim()) return setError("Write what happened in this follow-up");
    submit({
      outcome: form.outcome,
      leadStatus: form.leadStatus || undefined,
      nextDate: form.nextDate ? new Date(form.nextDate + "T10:00:00") : undefined,
    });
  };

  return (
    <FormModal
      title={`Complete follow-up: ${followUp.lead?.name || "Lead"}`}
      submitText="Mark Completed"
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit}
      size="max-w-md"
    >
      <Field label="Outcome *" className="sm:col-span-2">
        <textarea rows={3} value={form.outcome} onChange={change("outcome")} placeholder="Patient will visit on Monday" className={INPUT_STYLE} />
      </Field>

      <Field label="Update lead status">
        <select value={form.leadStatus} onChange={change("leadStatus")} className={INPUT_STYLE}>
          <option value="">No change</option>
          {LEAD_STATUS_OPTIONS.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </Field>
      <Field label="Next follow-up">
        <input type="date" value={form.nextDate} onChange={change("nextDate")} className={INPUT_STYLE} />
      </Field>
    </FormModal>
  );
}
