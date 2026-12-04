// "Today's Schedule" on the right side.

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { formatTime } from "../dashboardHelpers";
import Panel from "./Panel";
import StatusBadge from "./StatusBadge";

export default function TodaySchedule({ appointments }) {
  return (
    <Panel title="Today's Schedule">
      {appointments.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No appointments today</p>}

      <ul className="space-y-2">
        {appointments.map((item) => (
          <li key={item._id}>
            <Link
              to="/appointments"
              className="flex items-center justify-between gap-2 rounded-lg border-l-2 border-blue-500 py-1.5 pl-3 pr-2 transition hover:bg-blue-50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-[4.25rem] shrink-0 whitespace-nowrap text-xs font-medium text-slate-500">{formatTime(item.time)}</span>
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

      <Link to="/appointments" className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-blue-600 hover:underline">
        View Full Calendar <ArrowRight className="h-3 w-3" />
      </Link>
    </Panel>
  );
}