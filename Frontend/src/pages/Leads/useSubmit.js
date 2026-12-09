import { useState } from "react";

// Handles the saving flag and server error for every form in Leads and Follow-ups
export default function useSubmit(action, onDone) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (...args) => {
    setSaving(true);
    setError("");
    try {
      onDone(await action(...args));
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return { saving, error, setError, submit };
}
