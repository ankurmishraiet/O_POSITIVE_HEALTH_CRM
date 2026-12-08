import { CheckCircle2, Pencil, Trash2, Send, MessageCircle } from "lucide-react";
import { formatDateTime, whatsappLink } from "../../Leads/leadHelpers";

const HEADINGS = ["Reminder", "Type", "For", "Remind at", "WhatsApp", "Actions"];
const CELL = "border-t border-slate-100 px-4 py-3";
const ACTION_STYLE = "rounded-lg p-2 text-slate-400 transition-all duration-200 hover:scale-110 hover:text-white";

const TYPE_STYLES = {
  Appointment: "bg-indigo-50 text-indigo-600 ring-indigo-200",
  "Follow-up": "bg-amber-50 text-amber-600 ring-amber-200",
  Custom: "bg-slate-100 text-slate-600 ring-slate-200",
};

const WHATSAPP_STYLES = {
  Sent: "text-emerald-600",
  Failed: "text-red-600",
  "Not Sent": "text-slate-400",
};

export default function ReminderTable({ reminders, whatsappEnabled, onDone, onEdit, onDelete, onSendWhatsApp }) {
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
          {reminders.map((reminder) => {
            const pending = reminder.status === "Pending";

            return (
              <tr key={reminder._id} className="group transition-all duration-200 hover:relative hover:z-10 hover:scale-[1.01] hover:bg-blue-50 hover:shadow-lg">
                <td className={`${CELL} max-w-[260px] group-hover:shadow-[inset_4px_0_0_0_#2563eb]`}>
                  <p className={`font-semibold group-hover:text-blue-600 ${pending ? "text-slate-900" : "text-slate-400 line-through"}`}>{reminder.title}</p>
                  <p className="truncate text-xs text-slate-500" title={reminder.message}>{reminder.message || "No message"}</p>
                </td>
                <td className={CELL}>
                  <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${TYPE_STYLES[reminder.type]}`}>{reminder.type}</span>
                </td>
                <td className={`${CELL} text-sm`}>
                  <p className="text-slate-900">{reminder.contactName || "-"}</p>
                  <p className="text-xs text-slate-500">{reminder.phone}</p>
                </td>
                <td className={`${CELL} whitespace-nowrap text-sm text-slate-700`}>{formatDateTime(reminder.remindAt)}</td>
                <td className={`${CELL} text-sm`}>
                  <span className={`font-medium ${WHATSAPP_STYLES[reminder.whatsappStatus]}`} title={reminder.whatsappError}>
                    {reminder.sendWhatsApp ? reminder.whatsappStatus : "Off"}
                  </span>
                </td>
                <td className={CELL}>
                  <div className="flex gap-1">
                    {reminder.phone && (
                      <a
                        href={whatsappLink(reminder.phone, reminder.message || reminder.title)}
                        target="_blank"
                        rel="noreferrer"
                        title="Open in WhatsApp"
                        className={`${ACTION_STYLE} hover:bg-emerald-500`}
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    )}
                    {whatsappEnabled && pending && reminder.phone && (
                      <button onClick={() => onSendWhatsApp(reminder)} title="Send automatically" className={`${ACTION_STYLE} hover:bg-emerald-700`}>
                        <Send className="h-4 w-4" />
                      </button>
                    )}
                    {pending && (
                      <>
                        <button onClick={() => onDone(reminder)} title="Mark done" className={`${ACTION_STYLE} hover:bg-blue-600`}>
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => onEdit(reminder)} title="Edit" className={`${ACTION_STYLE} hover:bg-indigo-600`}>
                          <Pencil className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    <button onClick={() => onDelete(reminder)} title="Delete" className={`${ACTION_STYLE} hover:bg-red-600`}>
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
