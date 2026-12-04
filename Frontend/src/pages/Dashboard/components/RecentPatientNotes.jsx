import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { timeAgo } from "../dashboardHelpers";
import Panel from "./Panel";
import Avatar from "./Avatar";

export default function RecentPatientNotes({ items }) {
  return (
    <Panel title="Recent Patient Notes">
      {items.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No notes yet</p>}

      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item._id}>
            <Link to="/medical-records" className="flex items-start gap-3 rounded-lg p-1.5 transition hover:bg-blue-50">
              <Avatar name={item.patientName} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900">{item.patientName}</p>
                <p className="line-clamp-2 text-xs text-slate-600">{item.note}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{timeAgo(item.createdAt)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <Link to="/medical-records" className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-blue-600 hover:underline">
        View All Notes <ArrowRight className="h-3 w-3" />
      </Link>
    </Panel>
  );
}