import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import FormModal, { Field } from "../Leads/components/FormModal";
import useSubmit from "../Leads/useSubmit";
import { getLeads } from "../../services/LeadService";
import { createEstimate, updateEstimate } from "../../services/EstimateService";
import { INPUT_STYLE, formatCurrency, toInputDate } from "../Leads/leadHelpers";
import { COMMON_ITEMS, VALID_DAYS } from "./estimateHelpers";

const DAY = 24 * 60 * 60 * 1000;
const EMPTY_ITEM = { description: "", amount: "" };

const toForm = (estimate, lead) => ({
  lead: estimate?.lead?._id || lead?._id || "",
  treatment: estimate?.treatment || lead?.treatment || "",
  items: estimate?.items?.map((item) => ({ ...item })) || [{ ...EMPTY_ITEM }],
  discount: estimate?.discount || "",
  validUntil: toInputDate(estimate?.validUntil || Date.now() + VALID_DAYS * DAY),
  notes: estimate?.notes || "",
});

function validate(form, subtotal) {
  const errors = {};
  if (!form.lead) errors.lead = "Select a lead";
  if (!form.treatment.trim()) errors.treatment = "Treatment is required";
  if (form.items.some((item) => !item.description.trim() || item.amount === "" || Number(item.amount) < 0)) {
    errors.items = "Every item needs a description and an amount of 0 or more";
  }
  if (Number(form.discount) < 0) errors.discount = "Cannot be negative";
  if (Number(form.discount) > subtotal) errors.discount = "Cannot be more than the subtotal";
  if (!form.validUntil) errors.validUntil = "Choose a date";
  return errors;
}

// Used for adding and editing. "lead" fixes the lead when opened from Lead Details.
export default function AddEstimate({ estimate, lead, onClose, onSaved }) {
  const isEdit = !!estimate;
  const [form, setForm] = useState(() => toForm(estimate, lead));
  const [errors, setErrors] = useState({});
  const [leads, setLeads] = useState([]);

  const save = (data) => (isEdit ? updateEstimate(estimate._id, data) : createEstimate(data));
  const { saving, error, setError, submit } = useSubmit(save, onSaved);

  const chooseLead = !isEdit && !lead;

  useEffect(() => {
    if (chooseLead) getLeads().then(setLeads).catch((e) => setError(e.message));
  }, [chooseLead, setError]);

  const subtotal = form.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const total = Math.max(subtotal - (Number(form.discount) || 0), 0);

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const changeLead = (e) => {
    const picked = leads.find((l) => l._id === e.target.value);
    setForm({ ...form, lead: e.target.value, treatment: form.treatment || picked?.treatment || "" });
  };

  const changeItem = (index, key) => (e) =>
    setForm({ ...form, items: form.items.map((item, i) => (i === index ? { ...item, [key]: e.target.value } : item)) });

  const addItem = () => setForm({ ...form, items: [...form.items, { ...EMPTY_ITEM }] });
  const removeItem = (index) => setForm({ ...form, items: form.items.filter((_, i) => i !== index) });

  const handleSubmit = () => {
    const found = validate(form, subtotal);
    setErrors(found);
    if (Object.keys(found).length) return;

    submit({
      ...form,
      items: form.items.map((item) => ({ description: item.description.trim(), amount: Number(item.amount) })),
      discount: Number(form.discount) || 0,
    });
  };

  return (
    <FormModal
      title={isEdit ? `Edit ${estimate.estimateNo}` : "New Estimate"}
      submitText={isEdit ? "Save Changes" : "Create Estimate"}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit}
      size="max-w-2xl"
    >
      {chooseLead ? (
        <Field label="Lead *" error={errors.lead}>
          <select value={form.lead} onChange={changeLead} className={INPUT_STYLE}>
            <option value="">Select lead</option>
            {leads.map((l) => (
              <option key={l._id} value={l._id}>{l.name} ({l.phone})</option>
            ))}
          </select>
        </Field>
      ) : (
        <Field label="Lead">
          <input value={estimate?.lead?.name || lead?.name || ""} disabled className={`${INPUT_STYLE} bg-slate-50`} />
        </Field>
      )}
      <Field label="Treatment *" error={errors.treatment}>
        <input value={form.treatment} onChange={change("treatment")} placeholder="Knee Replacement" className={INPUT_STYLE} />
      </Field>

      <div className="space-y-2 sm:col-span-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Cost items *</span>
          <button type="button" onClick={addItem} className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800">
            <Plus className="h-4 w-4" /> Add item
          </button>
        </div>
        {form.items.map((item, index) => (
          <div key={index} className="flex gap-2">
            <input list="estimate-items" value={item.description} onChange={changeItem(index, "description")} placeholder="Surgeon fee" className={INPUT_STYLE} />
            <input type="number" min="0" value={item.amount} onChange={changeItem(index, "amount")} placeholder="₹ Amount" className={`${INPUT_STYLE} max-w-[150px]`} />
            <button
              type="button"
              onClick={() => removeItem(index)}
              disabled={form.items.length === 1}
              title="Remove item"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-600 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <datalist id="estimate-items">
          {COMMON_ITEMS.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        {errors.items && <p className="text-xs text-red-600">{errors.items}</p>}
      </div>

      <Field label="Discount (₹)" error={errors.discount}>
        <input type="number" min="0" value={form.discount} onChange={change("discount")} className={INPUT_STYLE} />
      </Field>
      <Field label="Valid until *" error={errors.validUntil}>
        <input type="date" value={form.validUntil} onChange={change("validUntil")} className={INPUT_STYLE} />
      </Field>

      <div className="flex flex-wrap justify-end gap-x-6 gap-y-1 rounded-lg bg-slate-50 px-4 py-3 text-sm sm:col-span-2">
        <span className="text-slate-500">Subtotal: <b className="text-slate-900">{formatCurrency(subtotal)}</b></span>
        <span className="text-slate-500">Discount: <b className="text-slate-900">{formatCurrency(Number(form.discount) || 0)}</b></span>
        <span className="text-slate-500">Total: <b className="text-blue-600">{formatCurrency(total)}</b></span>
      </div>

      <Field label="Notes" className="sm:col-span-2">
        <textarea rows={2} value={form.notes} onChange={change("notes")} placeholder="Package includes 3 days stay" className={INPUT_STYLE} />
      </Field>
    </FormModal>
  );
}
