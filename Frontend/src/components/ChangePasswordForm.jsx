import { useState } from "react";
import { request } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ChangePasswordForm() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (form.newPassword.length < 8) return setError("New password must be at least 8 characters");
    if (form.newPassword !== form.confirm) return setError("Passwords do not match");

    setLoading(true);
    try {
      const data = await request("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      localStorage.setItem("token", data.token); // old token is dead, keep the new one
      updateUser({ mustChangePassword: false });
      setMessage(data.message);
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-sm space-y-3">
      <h2 className="text-lg font-semibold">Change password</h2>

      {user?.mustChangePassword && (
        <p className="text-sm text-amber-600">
          You are using a temporary password. Please choose a new one to continue.
        </p>
      )}
      {message && <p className="text-sm text-green-600">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <input
        type="password"
        required
        placeholder="Current password"
        className="w-full border rounded-lg p-2.5"
        value={form.currentPassword}
        onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
      />
      <input
        type="password"
        required
        placeholder="New password"
        className="w-full border rounded-lg p-2.5"
        value={form.newPassword}
        onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
      />
      <input
        type="password"
        required
        placeholder="Confirm new password"
        className="w-full border rounded-lg p-2.5"
        value={form.confirm}
        onChange={(e) => setForm({ ...form, confirm: e.target.value })}
      />

      <button disabled={loading} className="bg-blue-600 text-white rounded-lg px-4 py-2.5 disabled:opacity-60">
        {loading ? "Updating..." : "Update password"}
      </button>
    </form>
  );
}