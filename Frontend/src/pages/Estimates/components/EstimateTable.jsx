import { Eye, Pencil, Trash2, Phone, MessageCircle } from "lucide-react";
import EstimateBadge from "./EstimateBadge";
import { formatCurrency, formatDate, whatsappLink } from "../../Leads/leadHelpers";
import { estimateMessage, isExpired, isLocked } from "../estimateHelpers";

const HEADINGS = ["Estimate", "Lead", "Treatment", "Total", "Valid until", "Status", "Actions"];
const CELL = "border-t border-slate-100 px-4 py-3";
const ACTION_STYLE = "rounded-lg p-2 text-slate-400 transition-all duration-200 hover:scale-110 hover:text-white";

export default function EstimateTable({ estimates, onView, onEdit, onDelete, onSent }) {
  const press = (action, estimate) => (e) => {
    e.stopPropagation();
    action(estimate);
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
          {estimates.map((estimate) => (
            <tr
              key={estimate._id}
              onClick={() => onView(estimate)}
              className="group cursor-pointer transition-all duration-200 hover:relative hover:z-10 hover:scale-[1.01] hover:bg-blue-50 hover:shadow-lg"
            >
              <td className={`${CELL} group-hover:shadow-[inset_4px_0_0_0_#2563eb]`}>
                <p className="font-semibold text-slate-900 group-hover:text-blue-600">{estimate.estimateNo}</p>
                <p className="text-xs text-slate-500">{formatDate(estimate.createdAt)}</p>
              </td>
              <td className={CELL}>
                <p className="text-sm font-medium text-slate-900">{estimate.lead?.name || "Deleted lead"}</p>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Phone className="h-3 w-3" /> {estimate.lead?.phone || "-"}
                </p>
              </td>
              <td className={`${CELL} max-w-[200px] truncate text-sm text-slate-700`} title={estimate.treatment}>{estimate.treatment}</td>
              <td className={`${CELL} whitespace-nowrap text-sm font-semibold text-slate-900`}>{formatCurrency(estimate.total)}</td>
              <td className={`${CELL} whitespace-nowrap text-sm ${isExpired(estimate) ? "font-medium text-orange-600" : "text-slate-700"}`}>
                {formatDate(estimate.validUntil)}
              </td>
              <td className={CELL}>
                <EstimateBadge estimate={estimate} />
              </td>
              <td className={CELL}>
                <div className="flex gap-1">
                  <button onClick={press(onView, estimate)} title="View" className={`${ACTION_STYLE} hover:bg-slate-700`}>
                    <Eye className="h-4 w-4" />
                  </button>
                  {estimate.lead && (
                    <a
                      href={whatsappLink(estimate.lead.phone, estimateMessage(estimate))}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSent(estimate);
                      }}
                      title="Send on WhatsApp"
                      className={`${ACTION_STYLE} hover:bg-emerald-500`}
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                  )}
                  {!isLocked(estimate) && (
                    <button onClick={press(onEdit, estimate)} title="Edit" className={`${ACTION_STYLE} hover:bg-blue-600`}>
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                  <button onClick={press(onDelete, estimate)} title="Delete" className={`${ACTION_STYLE} hover:bg-red-600`}>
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
