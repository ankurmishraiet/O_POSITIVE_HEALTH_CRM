// "Today's Appointments" list.

import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { appointments } from "../data/dashboardData";
import Panel from "./Panel";
import StatusBadge from "./StatusBadge";

export default function AppointmentOverview() {
  return (
    <Panel title="Today's Appointments" linkText="View all" linkTo="/appointments">
      <ul className="space-y-3">
        {appointments.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 border-l-2 border-blue-500 pl-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="w-16 shrink-0 text-xs font-medium text-slate-500">{item.time}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">{item.type}</p>
              </div>
            </div>
            <StatusBadge status={item.status} />
          </li>
        ))}
      </ul>

      <Link
        to="/appointments"
        className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        View Full Schedule <CalendarDays className="h-4 w-4" />
      </Link>
    </Panel>
  );
}
