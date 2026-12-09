import { useState } from "react";
import FormModal, { Field } from "./FormModal";
import useSubmit from "../useSubmit";
import { assignLeads } from "../../../services/LeadService";
import { ASSIGN_METHODS, INPUT_STYLE } from "../leadHelpers";

const METHOD_HELP = {
  Manual: "All selected leads go to the user you choose.",
  Automatic: "Each lead goes to the user with the fewest open leads.",
  "Round Robin": "Leads are given to users one by one, in turn.",
};

export default function AssignLeads({ leadIds, assignees, onClose, onSaved }) {
  const [method, setMethod] = useState("Manual");
  const [userId, setUserId] = useState("");
  const { saving, error, setError, submit } = useSubmit(assignLeads, onSaved);

  const handleSubmit = () => {
    if (method === "Manual" && !userId) return setError("Select a user");
    submit({ leadIds, method, userId });
  };

  return (
    <FormModal
      title={`Assign ${leadIds.length} lead${leadIds.length > 1 ? "s" : ""}`}
      submitText="Assign"
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit}
      size="max-w-md"
    >
      <div className="space-y-2 sm:col-span-2">
        {ASSIGN_METHODS.map((option) => (
          <label
            key={option}
            className={`flex cursor-pointer gap-3 rounded-lg border p-3 transition hover:border-blue-400 hover:bg-blue-50 ${
              method === option ? "border-blue-500 bg-blue-50" : "border-slate-200"
            }`}
          >
            <input type="radio" checked={method === option} onChange={() => setMethod(option)} className="mt-1 accent-blue-600" />
            <span>
              <span className="block text-sm font-medium text-slate-900">{option}</span>
              <span className="text-xs text-slate-500">{METHOD_HELP[option]}</span>
            </span>
          </label>
        ))}
      </div>

      {method === "Manual" && (
        <Field label="Assign to *" className="sm:col-span-2">
          <select value={userId} onChange={(e) => setUserId(e.target.value)} className={INPUT_STYLE}>
            <option value="">Select user</option>
            {assignees.map((user) => (
              <option key={user._id} value={user._id}>{user.name}</option>
            ))}
          </select>
        </Field>
      )}
    </FormModal>
  );
}
