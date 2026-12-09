import React, { useEffect, useState } from "react";
import { Loader2, UserPlus, KeyRound, Power } from "lucide-react";
import { request } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const ALL_ROLES = [
  "super_admin", "hospital_owner", "hospital_admin", "branch_manager",
  "sales_manager", "team_leader", "counsellor", "receptionist", "doctor",
  "marketing_executive", "tpa_executive", "accountant", "bd_executive", "patient",
];

// Same rule as the backend (CREATABLE in authController)
const rolesFor = (role) => {
  if (role === "super_admin") return ALL_ROLES;
  if (role === "hospital_owner") return ALL_ROLES.filter((r) => r !== "super_admin");
  return ALL_ROLES.filter((r) => !["super_admin", "hospital_owner"].includes(r));
};

const label = (r) => r.replace(/_/g, " ");

const emptyForm = {
  name: "", email: "", password: "", role: "receptionist", hospital: "", branch: "",
};

export default function UsersManager() {
  const { user } = useAuth();
  const isSuper = user?.role === "super_admin";

  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [tempInfo, setTempInfo] = useState(null);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      setUsers(await request("/auth/users"));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createUser = async (e) => {
    e.preventDefault();
    setError(""); setMessage(""); setTempInfo(null);
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");

    setCreating(true);
    try {
      await request("/auth/register", { method: "POST", body: JSON.stringify(form) });
      setMessage(`User created. Share the temporary password "${form.password}" privately.`);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const resetPassword = async (u) => {
    if (!window.confirm(`Reset password for ${u.name}?`)) return;
    setError(""); setMessage(""); setTempInfo(null);
    try {
      const data = await request(`/auth/users/${u._id}/reset-password`, {
        method: "PUT",
        body: JSON.stringify({}),
      });
      setTempInfo({ name: u.name, password: data.tempPassword });
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleActive = async (u) => {
    setError(""); setMessage(""); setTempInfo(null);
    try {
      await request(`/auth/users/${u._id}/status`, { method: "PUT", body: JSON.stringify({}) });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const th = { padding: "10px 12px", fontSize: 13, color: "#64748b", textAlign: "left" };
  const td = { padding: "10px 12px", fontSize: 14, borderTop: "1px solid #e2e8f0" };
  const linkBtn = {
    background: "none", border: "none", cursor: "pointer", fontSize: 13,
    display: "inline-flex", alignItems: "center", gap: 4, marginRight: 14,
  };

  return (
    <>
      <div className="settings-section-heading">
        <h2>User Management</h2>
        <p>Create staff accounts, reset passwords and enable or disable access.</p>
      </div>

      {error && <p style={{ color: "#dc2626", marginBottom: 12 }}>{error}</p>}
      {message && <p style={{ color: "#16a34a", marginBottom: 12 }}>{message}</p>}
      {tempInfo && (
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534",
          padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 14 }}>
          Temporary password for {tempInfo.name}: <b>{tempInfo.password}</b>
          <br />It will not be shown again. Share it privately.
        </div>
      )}

      {/* Create user (not a <form> because Settings already wraps tabs in one) */}
      <div className="settings-form-grid">
        <div className="settings-field">
          <label>Full Name</label>
          <input value={form.name} placeholder="Enter name"
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>

        <div className="settings-field">
          <label>Email</label>
          <input type="email" value={form.email} placeholder="user@hospital.com"
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>

        <div className="settings-field">
          <label>Temporary Password</label>
          <input value={form.password} placeholder="Minimum 8 characters"
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>

        <div className="settings-field">
          <label>Role</label>
          <select value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {rolesFor(user?.role).map((r) => (
              <option key={r} value={r}>{label(r)}</option>
            ))}
          </select>
        </div>

        {isSuper && (
          <div className="settings-field">
            <label>Hospital</label>
            <input value={form.hospital} placeholder="e.g. MediCore"
              onChange={(e) => setForm({ ...form, hospital: e.target.value })} />
          </div>
        )}

        <div className="settings-field">
          <label>Branch</label>
          <input value={form.branch} placeholder="e.g. Main"
            onChange={(e) => setForm({ ...form, branch: e.target.value })} />
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <button type="button" className="settings-save-btn" onClick={createUser}
          disabled={creating || !form.name || !form.email || !form.password}>
          {creating ? <Loader2 size={17} className="animate-spin" /> : <UserPlus size={17} />}
          {creating ? "Creating..." : "Create User"}
        </button>
      </div>

      <div className="settings-divider" />

      {/* User list */}
      <div className="settings-section-heading">
        <h2>All Users</h2>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>Name</th>
              <th style={th}>Email</th>
              <th style={th}>Role</th>
              <th style={th}>Status</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td style={td}>{u.name}</td>
                <td style={td}>{u.email}</td>
                <td style={{ ...td, textTransform: "capitalize" }}>{label(u.role)}</td>
                <td style={{ ...td, color: u.isActive ? "#16a34a" : "#dc2626" }}>
                  {u.isActive ? "Active" : "Disabled"}
                </td>
                <td style={td}>
                  <button type="button" style={{ ...linkBtn, color: "#2563eb" }}
                    onClick={() => resetPassword(u)}>
                    <KeyRound size={14} /> Reset password
                  </button>
                  {String(u._id) !== String(user?._id) && (
                    <button type="button" style={{ ...linkBtn, color: "#475569" }}
                      onClick={() => toggleActive(u)}>
                      <Power size={14} /> {u.isActive ? "Disable" : "Enable"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan="5" style={{ ...td, textAlign: "center", color: "#94a3b8" }}>
                No users found
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}