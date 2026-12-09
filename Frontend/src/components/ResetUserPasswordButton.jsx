import { useState } from "react";
import { request } from "../services/api";

export default function ResetUserPasswordButton({ userId }) {
  const [temp, setTemp] = useState("");
  const [error, setError] = useState("");

  const reset = async () => {
    if (!window.confirm("Reset this user's password?")) return;
    setError("");
    setTemp("");
    try {
      const data = await request(`/auth/users/${userId}/reset-password`, {
        method: "PUT",
        body: JSON.stringify({}),
      });
      setTemp(data.tempPassword);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <button onClick={reset} className="text-sm text-blue-600">
        Reset password
      </button>
      {temp && (
        <p className="text-sm text-green-700">
          Temporary password: <b>{temp}</b> (share it privately, it won't be shown again)
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}