import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { timeAgo } from "../dashboardHelpers";
import Panel from "./Panel";

const MAX_SHOWN = 5;

export default function NotificationsCard({ items }) {
  // Newest first, only the top few
  const latest = [...items]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, MAX_SHOWN);

  return (
    <Panel title="Notifications" linkText="View all" linkTo="/messages">
      {latest.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No new notifications</p>}

      <ul className="space-y-2">
        {latest.map((item) => (
          <li key={item._id}>
            <Link to="/messages" className="flex items-start gap-3 rounded-lg p-1.5 transition hover:bg-blue-50">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Bell className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-800">{item.title}</p>
                {item.message && <p className="text-xs text-slate-600">{item.message}</p>}
                <p className="text-[11px] text-slate-400">{timeAgo(item.createdAt)}</p>
              </div>
              {/* Blue dot for unread */}
              {!item.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-500" />}
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}