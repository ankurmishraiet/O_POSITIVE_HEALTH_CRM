// "Today's Schedule" on the right side.

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { appointments } from "../data/dashboardData";
import Panel from "./Panel";
import StatusBadge from "./StatusBadge";

export default function TodaySchedule() {
  return (
    <Panel title="Today's Schedule">
      <ul className="space-y-3">
        {appointments.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 border-l-2 border-blue-500 pl-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="w-[4.25rem] shrink-0 whitespace-nowrap text-xs font-medium text-slate-500">{item.time}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">{item.type}</p>
              </div>
            </div>
            <StatusBadge status={item.status} />
          </li>
        ))}
      </ul>

      <Link to="/appointments" className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-blue-600 hover:underline">
        View Full Calendar <ArrowRight className="h-3 w-3" />
      </Link>
    </Panel>
  );
}
