// "Recent Patient Notes" list.

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { recentNotes } from "../data/dashboardData";
import Panel from "./Panel";
import Avatar from "./Avatar";

export default function RecentPatientNotes() {
  return (
    <Panel title="Recent Patient Notes">
      <ul className="space-y-3">
        {recentNotes.map((item) => (
          <li key={item.id} className="flex items-start gap-3">
            <Avatar name={item.name} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900">{item.name}</p>
              <p className="text-xs text-slate-600">{item.note}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{item.time}</p>
            </div>
          </li>
        ))}
      </ul>

      <Link to="/medical-records" className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-blue-600 hover:underline">
        View All Notes <ArrowRight className="h-3 w-3" />
      </Link>
    </Panel>
  );
}
