import { formatTime } from "../dashboardHelpers";
import Panel from "./Panel";
import Avatar from "./Avatar";

export default function UpcomingConsultations({ items }) {
  return (
    <Panel title="Upcoming Consultations" linkText="View all" linkTo="/appointments">
      {items.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No upcoming consultations</p>}

      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item._id} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-xs font-medium text-slate-500">{formatTime(item.time)}</span>
            <Avatar name={item.patientName} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{item.patientName}</p>
              <p className="text-xs text-slate-500">{item.type}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}