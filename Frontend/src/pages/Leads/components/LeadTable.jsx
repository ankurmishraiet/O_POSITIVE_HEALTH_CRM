import { Eye, Pencil, Trash2, Phone } from "lucide-react";
import StatusBadge from "./StatusBadge";
import ScoreBadge from "./ScoreBadge";
import { getInitials, formatDate } from "../leadHelpers";

const HEADINGS = ["Lead", "AI Score", "Treatment", "Source", "Status", "Stage", "Assigned to", "Created", "Actions"];
const CELL = "border-t border-slate-100 px-4 py-3";
const ACTION_STYLE = "rounded-lg p-2 text-slate-400 transition-all duration-200 hover:scale-110 hover:text-white";

export default function LeadTable({ leads, selected, onToggle, onToggleAll, onView, onEdit, onDelete }) {
  const allSelected = leads.length > 0 && leads.every((lead) => selected.includes(lead._id));

  // Keeps a button or checkbox click from also opening the details
  const press = (action, lead) => (e) => {
    e.stopPropagation();
    action(lead);
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[1150px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <th className="w-10 px-4 py-3">
              <input type="checkbox" checked={allSelected} onChange={onToggleAll} className="h-4 w-4 cursor-pointer accent-blue-600" />
            </th>
            {HEADINGS.map((heading) => (
              <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {leads.map((lead) => (
            <tr
              key={lead._id}
              onClick={() => onView(lead)}
              className="group cursor-pointer transition-all duration-200 hover:relative hover:z-10 hover:scale-[1.01] hover:bg-blue-50 hover:shadow-lg"
            >
              <td className={`${CELL} group-hover:shadow-[inset_4px_0_0_0_#2563eb]`} onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={selected.includes(lead._id)}
                  onChange={() => onToggle(lead._id)}
                  className="h-4 w-4 cursor-pointer accent-blue-600"
                />
              </td>
              <td className={CELL}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                    {getInitials(lead.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 transition-colors group-hover:text-blue-600">{lead.name}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <Phone className="h-3 w-3" /> {lead.phone}
                    </p>
                  </div>
                </div>
              </td>
              <td className={CELL}>
                <ScoreBadge label={lead.scoreLabel} score={lead.score} />
              </td>
              <td className={`${CELL} max-w-[180px] truncate text-sm text-slate-700`}>{lead.treatment || "-"}</td>
              <td className={`${CELL} text-sm text-slate-700`}>{lead.source}</td>
              <td className={CELL}>
                <StatusBadge status={lead.status} />
              </td>
              <td className={`${CELL} text-sm text-slate-700`}>{lead.stage}</td>
              <td className={`${CELL} text-sm`}>
                {lead.assignedTo ? (
                  <span className="text-slate-700">{lead.assignedTo.name}</span>
                ) : (
                  <span className="text-amber-600">Unassigned</span>
                )}
              </td>
              <td className={`${CELL} whitespace-nowrap text-sm text-slate-600`}>{formatDate(lead.createdAt)}</td>
              <td className={CELL}>
                <div className="flex gap-1">
                  <button onClick={press(onView, lead)} title="View" className={`${ACTION_STYLE} hover:bg-blue-600`}>
                    <Eye className="h-4 w-4" />
                  </button>
                  <button onClick={press(onEdit, lead)} title="Edit" className={`${ACTION_STYLE} hover:bg-emerald-600`}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={press(onDelete, lead)} title="Delete" className={`${ACTION_STYLE} hover:bg-red-600`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
