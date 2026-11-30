// "Upcoming Consultations" list.

import { upcomingConsultations } from "../data/dashboardData";
import Panel from "./Panel";
import Avatar from "./Avatar";

export default function UpcomingConsultations() {
  return (
    <Panel title="Upcoming Consultations" linkText="View all" linkTo="/appointments">
      <ul className="space-y-3">
        {upcomingConsultations.map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-xs font-medium text-slate-500">{item.time}</span>
            <Avatar name={item.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
              <p className="text-xs text-slate-500">{item.type}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
