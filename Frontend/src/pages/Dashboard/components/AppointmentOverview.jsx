// "Today's Appointments" list.

import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { formatTime } from "../dashboardHelpers";
import Panel from "./Panel";
import StatusBadge from "./StatusBadge";

export default function AppointmentOverview({ appointments }) {
  return (
    <Panel title="Today's Appointments" linkText="View all" linkTo="/appointments">
      {appointments.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No appointments today</p>}

      <ul className="space-y-2">
        {appointments.map((item) => (
          <li key={item._id}>
            <Link
              to="/appointments"
              className="flex items-center justify-between gap-2 rounded-lg border-l-2 border-blue-500 py-1.5 pl-3 pr-2 transition hover:bg-blue-50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-16 shrink-0 text-xs font-medium text-slate-500">{formatTime(item.time)}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{item.patientName}</p>
                  <p className="text-xs text-slate-500">{item.type}</p>
                </div>
              </div>
              <StatusBadge status={item.status} />
            </Link>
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