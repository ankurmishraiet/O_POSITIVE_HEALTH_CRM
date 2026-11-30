// "Notifications" list on the right side.

import { notifications } from "../data/dashboardData";
import Panel from "./Panel";

// Icon box colours
const COLORS = {
  indigo: "bg-indigo-50 text-indigo-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-red-500",
};

export default function NotificationsCard() {
  return (
    <Panel title="Notifications" linkText="View all" linkTo="/messages">
      <ul className="space-y-3">
        {notifications.map((item) => {
          const Icon = item.icon;

          return (
            <li key={item.id} className="flex items-start gap-3">
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${COLORS[item.color]}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-700">{item.text}</p>
                <p className="text-[11px] text-slate-400">{item.time}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
