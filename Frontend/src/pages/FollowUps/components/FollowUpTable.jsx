import { CheckCircle2, CalendarClock, Trash2, Phone, MessageCircle } from "lucide-react";
import { formatDate, isMissed, whatsappLink } from "../../Leads/leadHelpers";

const HEADINGS = ["Lead", "Type", "Due date", "Note", "Assigned to", "Status", "Actions"];
const CELL = "border-t border-slate-100 px-4 py-3";
const ACTION_STYLE = "rounded-lg p-2 text-slate-400 transition-all duration-200 hover:scale-110 hover:text-white";

function FollowUpStatus({ followUp }) {
  if (followUp.status === "Completed") {
    return (
      <div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600 ring-1 ring-emerald-200">Completed</span>
        <p className="mt-1 max-w-[200px] truncate text-xs text-slate-500" title={followUp.outcome}>{followUp.outcome}</p>
      </div>
    );
  }

  return isMissed(followUp) ? (
    <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 ring-1 ring-red-200">Missed</span>
  ) : (
    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-600 ring-1 ring-amber-200">Pending</span>
  );
}

export default function FollowUpTable({ followUps, onOpenLead, onComplete, onReschedule, onDelete }) {
  const press = (action, followUp) => (e) => {
    e.stopPropagation();
    action(followUp);
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[950px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            {HEADINGS.map((heading) => (
              <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {followUps.map((followUp) => {
            const pending = followUp.status === "Pending";

            return (
              <tr
                key={followUp._id}
                onClick={() => followUp.lead && onOpenLead(followUp.lead)}
                className="group cursor-pointer transition-all duration-200 hover:relative hover:z-10 hover:scale-[1.01] hover:bg-blue-50 hover:shadow-lg"
              >
                <td className={`${CELL} group-hover:shadow-[inset_4px_0_0_0_#2563eb]`}>
                  <p className="font-semibold text-slate-900 group-hover:text-blue-600">{followUp.lead?.name || "Deleted lead"}</p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Phone className="h-3 w-3" /> {followUp.lead?.phone || "-"}
                  </p>
                </td>
                <td className={`${CELL} text-sm text-slate-700`}>{followUp.type}</td>
                <td className={`${CELL} whitespace-nowrap text-sm ${isMissed(followUp) ? "font-medium text-red-600" : "text-slate-700"}`}>
                  {formatDate(followUp.dueDate)}
                </td>
                <td className={`${CELL} max-w-[220px] truncate text-sm text-slate-600`} title={followUp.note}>{followUp.note || "-"}</td>
                <td className={`${CELL} text-sm text-slate-700`}>{followUp.assignedTo?.name || "-"}</td>
                <td className={CELL}>
                  <FollowUpStatus followUp={followUp} />
                </td>
                <td className={CELL}>
                  <div className="flex gap-1">
                    {pending && followUp.lead && (
                      <a
                        href={whatsappLink(followUp.lead.phone, `Hello ${followUp.lead.name}, `)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title="Open in WhatsApp"
                        className={`${ACTION_STYLE} hover:bg-emerald-500`}
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    )}
                    {pending && (
                      <>
                        <button onClick={press(onComplete, followUp)} title="Mark completed" className={`${ACTION_STYLE} hover:bg-emerald-600`}>
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                        <button onClick={press(onReschedule, followUp)} title="Reschedule" className={`${ACTION_STYLE} hover:bg-blue-600`}>
                          <CalendarClock className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    <button onClick={press(onDelete, followUp)} title="Delete" className={`${ACTION_STYLE} hover:bg-red-600`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
