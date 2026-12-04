import { Link } from "react-router-dom";
import { formatTime } from "../dashboardHelpers";
import Panel from "./Panel";
import Avatar from "./Avatar";

export default function UpcomingConsultations({ items }) {
  return (
    <Panel title="Upcoming Consultations" linkText="View all" linkTo="/appointments">
      {items.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No upcoming consultations</p>}

      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item._id}>
            <Link to="/appointments" className="flex items-center gap-3 rounded-lg p-1.5 transition hover:bg-blue-50">
              <span className="w-16 shrink-0 text-xs font-medium text-slate-500">{formatTime(item.time)}</span>
              <Avatar name={item.patientName} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{item.patientName}</p>
                <p className="text-xs text-slate-500">{item.type}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}