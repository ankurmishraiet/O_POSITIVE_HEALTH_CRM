
import React, { useState } from "react";
import {
  Building2,
  UserRound,
  Bell,
  ShieldCheck,
  SlidersHorizontal,
  Monitor,
  Camera,
  Save,
  Lock,
  Mail,
  Phone,
  MapPin,
  Globe,
  Clock,
  CalendarDays,
  Eye,
  EyeOff,
  CheckCircle2,
  Upload,
} from "lucide-react";

import "./Settings.css";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("General");
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [hospital, setHospital] = useState({
    name: "MediCore General Hospital",
    email: "contact@medicore.com",
    phone: "+91 9876543210",
    address: "Sector 62, Noida, Uttar Pradesh",
    website: "www.medicore.com",
    registration: "HOSP-2026-001",
  });

  const [profile, setProfile] = useState({
    name: "Admin User",
    email: "admin@medicore.com",
    phone: "+91 9876543210",
    role: "Hospital Administrator",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    appointments: true,
    cancellations: true,
    inventory: true,
    lowStock: true,
    newPatients: false,
    reports: true,
  });

  const [preferences, setPreferences] = useState({
    language: "English",
    timezone: "Asia/Kolkata",
    dateFormat: "DD/MM/YYYY",
    theme: "Light",
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
  });

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const tabs = [
    { name: "General", icon: <Building2 size={18} /> },
    { name: "Profile", icon: <UserRound size={18} /> },
    { name: "Notifications", icon: <Bell size={18} /> },
    { name: "Security", icon: <ShieldCheck size={18} /> },
    { name: "Preferences", icon: <SlidersHorizontal size={18} /> },
    { name: "System", icon: <Monitor size={18} /> },
  ];

  const updateField = (setter, field, value) => {
    setter(prev => ({
      ...prev,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (activeTab === "Security" && passwords.newPassword) {
      if (passwords.newPassword.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
      }

      if (passwords.newPassword !== passwords.confirm) {
        alert("New password and confirm password do not match.");
        return;
      }

      setPasswords({
        current: "",
        newPassword: "",
        confirm: "",
      });
    }

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  const handleNotification = (field) => {
    updateField(
      setNotifications,
      field,
      !notifications[field]
    );
  };

  const renderGeneral = () => (
    <>
      <div className="settings-section-heading">
        <h2>Hospital Information</h2>
        <p>Manage your hospital's basic information and contact details.</p>
      </div>

      <div className="settings-logo-section">
        <div className="hospital-logo">
          <Building2 size={30} />
        </div>

        <div>
          <h3>Hospital Logo</h3>
          <p>Upload your hospital branding logo.</p>

          <button
            type="button"
            className="settings-upload-btn"
            onClick={() => document.getElementById("hospital-logo-input").click()}
          >
            <Upload size={15} />
            Upload Logo
          </button>

          <input
            id="hospital-logo-input"
            type="file"
            accept="image/*"
            hidden
          />
        </div>
      </div>

      <div className="settings-divider" />

      <div className="settings-form-grid">
        <div className="settings-field full">
          <label>Hospital Name</label>
          <div className="settings-input-icon">
            <Building2 size={17} />
            <input
              value={hospital.name}
              onChange={e =>
                updateField(setHospital, "name", e.target.value)
              }
              placeholder="Enter hospital name"
            />
          </div>
        </div>

        <div className="settings-field">
          <label>Official Email</label>
          <div className="settings-input-icon">
            <Mail size={17} />
            <input
              type="email"
              value={hospital.email}
              onChange={e =>
                updateField(setHospital, "email", e.target.value)
              }
            />
          </div>
        </div>

        <div className="settings-field">
          <label>Contact Number</label>
          <div className="settings-input-icon">
            <Phone size={17} />
            <input
              value={hospital.phone}
              onChange={e =>
                updateField(setHospital, "phone", e.target.value)
              }
            />
          </div>
        </div>

        <div className="settings-field full">
          <label>Hospital Address</label>
          <div className="settings-input-icon">
            <MapPin size={17} />
            <input
              value={hospital.address}
              onChange={e =>
                updateField(setHospital, "address", e.target.value)
              }
            />
          </div>
        </div>

        <div className="settings-field">
          <label>Website</label>
          <div className="settings-input-icon">
            <Globe size={17} />
            <input
              value={hospital.website}
              onChange={e =>
                updateField(setHospital, "website", e.target.value)
              }
            />
          </div>
        </div>

        <div className="settings-field">
          <label>Registration Number</label>
          <input
            value={hospital.registration}
            onChange={e =>
              updateField(setHospital, "registration", e.target.value)
            }
          />
        </div>
      </div>
    </>
  );

  const renderProfile = () => (
    <>
      <div className="settings-section-heading">
        <h2>Personal Information</h2>
        <p>Manage your administrator profile and personal details.</p>
      </div>

      <div className="settings-profile-card">
        <div className="settings-profile-avatar">AU</div>

        <div className="settings-profile-info">
          <h3>{profile.name}</h3>
          <p>{profile.role}</p>
          <button
            type="button"
            className="settings-upload-btn"
            onClick={() => document.getElementById("profile-image-input").click()}
          >
            <Camera size={15} />
            Change Photo
          </button>
          <input
            id="profile-image-input"
            type="file"
            accept="image/*"
            hidden
          />
        </div>
      </div>

      <div className="settings-divider" />

      <div className="settings-form-grid">
        <div className="settings-field">
          <label>Full Name</label>
          <input
            value={profile.name}
            onChange={e =>
              updateField(setProfile, "name", e.target.value)
            }
          />
        </div>

        <div className="settings-field">
          <label>Designation</label>
          <input value={profile.role} readOnly />
        </div>

        <div className="settings-field">
          <label>Email Address</label>
          <div className="settings-input-icon">
            <Mail size={17} />
            <input
              type="email"
              value={profile.email}
              onChange={e =>
                updateField(setProfile, "email", e.target.value)
              }
            />
          </div>
        </div>

        <div className="settings-field">
          <label>Phone Number</label>
          <div className="settings-input-icon">
            <Phone size={17} />
            <input
              value={profile.phone}
              onChange={e =>
                updateField(setProfile, "phone", e.target.value)
              }
            />
          </div>
        </div>
      </div>
    </>
  );

  const notificationItems = [
    {
      title: "Email Notifications",
      description: "Receive important updates through email.",
      field: "email",
    },
    {
      title: "Appointment Reminders",
      description: "Get notified about upcoming appointments.",
      field: "appointments",
    },
    {
      title: "Appointment Cancellations",
      description: "Receive alerts when appointments are cancelled.",
      field: "cancellations",
    },
    {
      title: "Inventory Notifications",
      description: "Get updates about hospital inventory.",
      field: "inventory",
    },
    {
      title: "Low Stock Alerts",
      description: "Receive alerts when stock reaches its minimum level.",
      field: "lowStock",
    },
    {
      title: "New Patient Registration",
      description: "Get notified when a new patient is registered.",
      field: "newPatients",
    },
    {
      title: "Report Notifications",
      description: "Receive updates when reports become available.",
      field: "reports",
    },
  ];

  const renderNotifications = () => (
    <>
      <div className="settings-section-heading">
        <h2>Notification Settings</h2>
        <p>Choose which notifications you want to receive.</p>
      </div>

      <div className="settings-notification-list">
        {notificationItems.map(item => (
          <div className="settings-notification-item" key={item.field}>
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>

            <label className="settings-switch">
              <input
                type="checkbox"
                checked={notifications[item.field]}
                onChange={() => handleNotification(item.field)}
              />
              <span className="settings-switch-slider" />
            </label>
          </div>
        ))}
      </div>
    </>
  );

  const renderSecurity = () => (
    <>
      <div className="settings-section-heading">
        <h2>Security Settings</h2>
        <p>Manage your account password and security preferences.</p>
      </div>

      <div className="settings-security-box">
        <div className="settings-security-icon">
          <Lock size={21} />
        </div>

        <div>
          <h3>Change Password</h3>
          <p>Use a strong password to keep your account secure.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        <div className="settings-field full">
          <label>Current Password</label>
          <input
            type="password"
            value={passwords.current}
            onChange={e =>
              setPasswords(prev => ({
                ...prev,
                current: e.target.value,
              }))
            }
            placeholder="Enter current password"
          />
        </div>

        <div className="settings-field">
          <label>New Password</label>
          <div className="settings-input-icon">
            <input
              type={showPassword ? "text" : "password"}
              value={passwords.newPassword}
              onChange={e =>
                setPasswords(prev => ({
                  ...prev,
                  newPassword: e.target.value,
                }))
              }
              placeholder="Enter new password"
            />
            <button
              type="button"
              className="settings-eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div className="settings-field">
          <label>Confirm New Password</label>
          <input
            type="password"
            value={passwords.confirm}
            onChange={e =>
              setPasswords(prev => ({
                ...prev,
                confirm: e.target.value,
              }))
            }
            placeholder="Confirm new password"
          />
        </div>
      </div>

      <div className="settings-divider" />

      <div className="settings-section-heading">
        <h2>Additional Security</h2>
        <p>Configure additional account protection.</p>
      </div>

      <div className="settings-notification-list">
        <div className="settings-notification-item">
          <div>
            <h3>Two-Factor Authentication</h3>
            <p>Add an additional verification step to your login.</p>
          </div>

          <label className="settings-switch">
            <input
              type="checkbox"
              checked={security.twoFactor}
              onChange={() =>
                updateField(
                  setSecurity,
                  "twoFactor",
                  !security.twoFactor
                )
              }
            />
            <span className="settings-switch-slider" />
          </label>
        </div>

        <div className="settings-notification-item">
          <div>
            <h3>Login Alerts</h3>
            <p>Get notified about new account login activity.</p>
          </div>

          <label className="settings-switch">
            <input
              type="checkbox"
              checked={security.loginAlerts}
              onChange={() =>
                updateField(
                  setSecurity,
                  "loginAlerts",
                  !security.loginAlerts
                )
              }
            />
            <span className="settings-switch-slider" />
          </label>
        </div>
      </div>
    </>
  );

  const renderPreferences = () => (
    <>
      <div className="settings-section-heading">
        <h2>System Preferences</h2>
        <p>Customize your MediCore AI experience.</p>
      </div>

      <div className="settings-form-grid">
        <div className="settings-field">
          <label>Language</label>
          <div className="settings-input-icon">
            <Globe size={17} />
            <select
              value={preferences.language}
              onChange={e =>
                updateField(setPreferences, "language", e.target.value)
              }
            >
              <option>English</option>
              <option>Hindi</option>
            </select>
          </div>
        </div>

        <div className="settings-field">
          <label>Timezone</label>
          <div className="settings-input-icon">
            <Clock size={17} />
            <select
              value={preferences.timezone}
              onChange={e =>
                updateField(setPreferences, "timezone", e.target.value)
              }
            >
              <option value="Asia/Kolkata">India Standard Time (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time</option>
              <option value="Europe/London">London Time</option>
            </select>
          </div>
        </div>

        <div className="settings-field">
          <label>Date Format</label>
          <div className="settings-input-icon">
            <CalendarDays size={17} />
            <select
              value={preferences.dateFormat}
              onChange={e =>
                updateField(setPreferences, "dateFormat", e.target.value)
              }
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>

        <div className="settings-field">
          <label>Appearance</label>
          <div className="settings-input-icon">
            <Monitor size={17} />
            <select
              value={preferences.theme}
              onChange={e =>
                updateField(setPreferences, "theme", e.target.value)
              }
            >
              <option>Light</option>
              <option>Dark</option>
              <option>System Default</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );

  const renderSystem = () => (
    <>
      <div className="settings-section-heading">
        <h2>System Information</h2>
        <p>View application details and platform information.</p>
      </div>

      <div className="settings-system-card">
        <div className="settings-system-logo">
          <Building2 size={30} />
        </div>
        <div>
          <h3>MediCore AI ERP</h3>
          <p>Hospital Management & Healthcare Administration Platform</p>
          <span className="settings-system-badge">
            <CheckCircle2 size={13} />
            Application Active
          </span>
        </div>
      </div>

      <div className="settings-system-details">
        <div>
          <span>Application Name</span>
          <strong>MediCore AI ERP</strong>
        </div>

        <div>
          <span>Application Version</span>
          <strong>1.0.0</strong>
        </div>

        <div>
          <span>Platform</span>
          <strong>Web Application</strong>
        </div>

        <div>
          <span>Environment</span>
          <strong>Development</strong>
        </div>

        <div>
          <span>Frontend Framework</span>
          <strong>React + Vite</strong>
        </div>

        <div>
          <span>System Status</span>
          <strong className="system-active">Operational</strong>
        </div>
      </div>
    </>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "General":
        return renderGeneral();
      case "Profile":
        return renderProfile();
      case "Notifications":
        return renderNotifications();
      case "Security":
        return renderSecurity();
      case "Preferences":
        return renderPreferences();
      case "System":
        return renderSystem();
      default:
        return renderGeneral();
    }
  };

  return (
    <div className="settings-page">

      {/* Page Header */}
      <div className="settings-page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your hospital account and application preferences.</p>
        </div>
      </div>

      {/* Settings Layout */}
      <div className="settings-layout">

        {/* Sidebar */}
        <aside className="settings-sidebar">
          <h3>Settings Menu</h3>

          {tabs.map(tab => (
            <button
              type="button"
              key={tab.name}
              className={
                activeTab === tab.name
                  ? "settings-tab active"
                  : "settings-tab"
              }
              onClick={() => {
                setActiveTab(tab.name);
                setSaved(false);
              }}
            >
              {tab.icon}
              <span>{tab.name}</span>
            </button>
          ))}
        </aside>

        {/* Content */}
        <main className="settings-content">

          <form onSubmit={handleSave}>
            {renderContent()}

            {activeTab !== "System" && (
              <div className="settings-save-footer">
                {saved && (
                  <span className="settings-saved-message">
                    <CheckCircle2 size={16} />
                    Changes saved successfully
                  </span>
                )}

                <button type="submit" className="settings-save-btn">
                  <Save size={17} />
                  Save Changes
                </button>
              </div>
            )}
          </form>

        </main>
      </div>
    </div>
  );
};

export default Settings;
