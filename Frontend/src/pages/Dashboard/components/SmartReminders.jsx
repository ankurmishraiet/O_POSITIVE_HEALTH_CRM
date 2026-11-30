// "Smart Reminders": each row has a link to the page where the work is done.

import { Link } from "react-router-dom";
import { reminders } from "../data/dashboardData";
import Panel from "./Panel";

// Icon box colours
const COLORS = {
  blue: "bg-blue-50 text-blue-600",
  indigo: "bg-indigo-50 text-indigo-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-red-500",
  orange: "bg-orange-50 text-orange-500",
};

export default function SmartReminders() {
  return (
    <Panel title="Smart Reminders">
      <ul className="space-y-3">
        {reminders.map((item) => {
          const Icon = item.icon;

          return (
            <li key={item.id} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${COLORS[item.color]}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-xs text-slate-700">{item.text}</p>
              </div>
              <Link to={item.to} className="shrink-0 text-xs font-medium text-blue-600 hover:underline">
                {item.action}
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
