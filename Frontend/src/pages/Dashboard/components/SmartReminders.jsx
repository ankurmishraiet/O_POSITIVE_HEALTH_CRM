import { Link } from "react-router-dom";
import { CalendarCheck, CalendarPlus, FlaskConical, Pill, Receipt } from "lucide-react";
import Panel from "./Panel";

const COLORS = {
  blue: "bg-blue-50 text-blue-600",
  indigo: "bg-indigo-50 text-indigo-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-red-500",
  orange: "bg-orange-50 text-orange-500",
};

// One row per count the backend sends
const ROWS = [
  { key: "followUpsDueToday", text: "Follow-ups due today", action: "View", to: "/appointments", icon: CalendarCheck, color: "blue" },
  { key: "labReportsPendingReview", text: "Lab reports pending review", action: "Review", to: "/lab-reports", icon: FlaskConical, color: "indigo" },
  { key: "prescriptionsPending", text: "Prescriptions pending", action: "Review", to: "/prescriptions", icon: Pill, color: "green" },
  { key: "unpaidInvoices", text: "Unpaid invoices", action: "View", to: "/billing", icon: Receipt, color: "red" },
  { key: "appointmentsNeedConfirmation", text: "Appointments need confirmation", action: "Confirm", to: "/appointments", icon: CalendarPlus, color: "orange" },
];

export default function SmartReminders({ reminders }) {
  // Hide the rows that have nothing pending
  const rows = ROWS.filter((row) => reminders[row.key] > 0);

  return (
    <Panel title="Smart Reminders">
      {rows.length === 0 && <p className="py-6 text-center text-sm text-slate-500">All caught up!</p>}

      <ul className="space-y-3">
        {rows.map((row) => {
          const Icon = row.icon;

          return (
            <li key={row.key} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${COLORS[row.color]}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-xs text-slate-700">
                  {reminders[row.key]} {row.text}
                </p>
              </div>
              <Link to={row.to} className="shrink-0 text-xs font-medium text-blue-600 hover:underline">
                {row.action}
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}