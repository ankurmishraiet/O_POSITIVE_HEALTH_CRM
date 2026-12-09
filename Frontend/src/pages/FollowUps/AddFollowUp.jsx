import { useEffect, useState } from "react";
import FormModal, { Field } from "../Leads/components/FormModal";
import useSubmit from "../Leads/useSubmit";
import { createFollowUp, updateFollowUp } from "../../services/FollowUpService";
import { getLeads } from "../../services/LeadService";
import { FOLLOW_UP_TYPES, INPUT_STYLE, toInputDate } from "../Leads/leadHelpers";

// Pass "leadId" to add for one lead, or "followUp" to reschedule an existing one.
// "initial" pre-fills the form, for example from the AI suggestion.
export default function AddFollowUp({ leadId, followUp, initial = {}, onClose, onSaved }) {
  const isEdit = !!followUp;
  const fixedLead = leadId || followUp?.lead?._id;

  const [form, setForm] = useState({
    lead: fixedLead || "",
    dueDate: toInputDate(followUp?.dueDate || initial.dueDate),
    type: followUp?.type || initial.type || "Call",
    note: followUp?.note || initial.note || "",
  });
  const [leads, setLeads] = useState([]);

  const save = (data) => (isEdit ? updateFollowUp(followUp._id, data) : createFollowUp(data));
  const { saving, error, setError, submit } = useSubmit(save, onSaved);

  useEffect(() => {
    if (fixedLead) return;
    let cancelled = false;
    getLeads()
      .then((list) => !cancelled && setLeads(list.filter((l) => !["Lost", "Not Interested"].includes(l.status))))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [fixedLead, setError]);

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = () => {
    if (!form.lead) return setError("Select a lead");
    if (!form.dueDate) return setError("Choose a date");
    submit({ ...form, dueDate: new Date(form.dueDate + "T10:00:00") });
  };

  return (
    <FormModal
      title={isEdit ? "Reschedule Follow-up" : "New Follow-up"}
      submitText={isEdit ? "Save" : "Add Follow-up"}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit}
      size="max-w-md"
    >
      {!fixedLead && (
        <Field label="Lead *" className="sm:col-span-2">
          <select value={form.lead} onChange={change("lead")} className={INPUT_STYLE}>
            <option value="">Select lead</option>
            {leads.map((lead) => (
              <option key={lead._id} value={lead._id}>{lead.name} ({lead.phone})</option>
            ))}
          </select>
        </Field>
      )}

      <Field label="Date *">
        <input type="date" value={form.dueDate} onChange={change("dueDate")} className={INPUT_STYLE} />
      </Field>
      <Field label="Type">
        <select value={form.type} onChange={change("type")} className={INPUT_STYLE}>
          {FOLLOW_UP_TYPES.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </Field>

      <Field label="Note" className="sm:col-span-2">
        <textarea rows={2} value={form.note} onChange={change("note")} placeholder="Discuss package price" className={INPUT_STYLE} />
      </Field>
    </FormModal>
  );
}
