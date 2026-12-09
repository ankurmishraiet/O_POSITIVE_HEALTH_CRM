import { useState } from "react";
import FormModal, { Field } from "../Leads/components/FormModal";
import useSubmit from "../Leads/useSubmit";
import { setTarget } from "../../services/TeamPerformanceService";
import { INPUT_STYLE } from "../Leads/leadHelpers";
import { TARGET_FIELDS, monthLabel } from "./teamHelpers";

export default function SetTarget({ member, month, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    Object.fromEntries(TARGET_FIELDS.map(({ key }) => [key, member.target?.[key] || ""]))
  );
  const [errors, setErrors] = useState({});
  const { saving, error, submit } = useSubmit(setTarget, onSaved);

  const handleSubmit = () => {
    const found = Object.fromEntries(TARGET_FIELDS.filter(({ key }) => Number(form[key]) < 0).map(({ key }) => [key, "Cannot be negative"]));
    setErrors(found);
    if (Object.keys(found).length) return;

    const values = Object.fromEntries(TARGET_FIELDS.map(({ key }) => [key, Number(form[key]) || 0]));
    submit({ user: member._id, month, ...values });
  };

  return (
    <FormModal title={`Target for ${member.name}`} submitText="Save Target" saving={saving} error={error} onClose={onClose} onSubmit={handleSubmit}>
      <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700 sm:col-span-2">
        {monthLabel(month)}. Leave a field empty or 0 to skip that target.
      </p>
      {TARGET_FIELDS.map(({ key, label, placeholder }) => (
        <Field key={key} label={label} error={errors[key]} className={key === "revenue" ? "sm:col-span-2" : ""}>
          <input
            type="number"
            min="0"
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            placeholder={placeholder}
            className={INPUT_STYLE}
          />
        </Field>
      ))}
    </FormModal>
  );
}
