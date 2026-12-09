// src/layouts/Sidebar.jsx
// Left menu. To add or rename a menu item, edit the MENU list below.
// The "to" value must match a path in routes/AppRoutes.jsx.
// Items are filtered by the logged-in user's role (see config/access.js).

import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Pill,
  FlaskConical,
  ClipboardList,
  Receipt,
  FolderOpen,
  Brain,
  MessageSquare,
  CheckSquare,
  BarChart3,
  Package,
  Settings,
  HeartPulse,
  LogOut,
  Target,
  PhoneCall,
  BellRing,
  FileBarChart,
  FileText,
  Trophy,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { canAccess } from "../config/access";
import useTeamAccess from "../pages/TeamPerformance/useTeamAccess";

const MENU = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/leads", label: "Leads", icon: Target },
  { to: "/follow-ups", label: "Follow-ups", icon: PhoneCall },
  { to: "/reminders", label: "Reminders", icon: BellRing },
  { to: "/estimates", label: "Estimates", icon: FileText },
  { to: "/crm-reports", label: "CRM Reports", icon: FileBarChart },
  { to: "/team-performance", label: "Team Performance", icon: Trophy },
  { to: "/patients", label: "Patients", icon: Users },
  { to: "/appointments", label: "Appointments", icon: CalendarDays },
  { to: "/prescriptions", label: "Prescriptions", icon: Pill },
  { to: "/lab-reports", label: "Lab Reports", icon: FlaskConical },
  { to: "/treatment-plans", label: "Treatment Plans", icon: ClipboardList },
  { to: "/billing", label: "Billing & Invoices", icon: Receipt },
  { to: "/medical-records", label: "Medical Records", icon: FolderOpen },
  { to: "/ai-diagnosis", label: "AI Diagnosis Support", icon: Brain },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/inventory", label: "Inventory", icon: Package },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const teamAccess = useTeamAccess(user);

  // Show only the pages this role is allowed to open
  const visibleMenu = MENU.filter((item) =>
    item.to === "/team-performance" ? teamAccess.canView : canAccess(user?.role, item.to)
  );

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
          <HeartPulse className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold leading-tight text-slate-900">MediCore AI</p>
          <p className="text-xs text-slate-500">MediCore AI ERP</p>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {visibleMenu.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logged-in user + logout */}
      <div className="border-t border-slate-200 p-3">
        <p className="truncate px-3 text-sm font-medium text-slate-900">{user?.name}</p>
        <p className="mb-2 px-3 text-xs capitalize text-slate-500">
          {user?.role?.replace(/_/g, " ")}
        </p>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}