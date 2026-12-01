import { useEffect } from "react";
import { X, Hash, FileText, IndianRupee, BadgeCheck, CalendarDays, Pencil, Trash2 } from "lucide-react";
import StatusBadge from "./components/StatusBadge";
import { getInitials, formatDate, formatMoney, invoiceNumber } from "./invoiceHelpers";

function InfoRow({ icon, label, value }) {
  const Icon = icon;
  return (
    <div className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-slate-50">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="break-words text-sm font-medium text-slate-900">{value || "Not added"}</p>
      </div>
    </div>
  );
}

export default function InvoiceDetails({ invoice, onClose, onEdit, onDelete }) {
  // Close with the Esc key
  useEffect(() => {
    const closeOnEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEsc);
    return () => window.removeEventListener("keydown", closeOnEsc);
  }, [onClose]);

  const patientName = invoice.patient?.name || "Unknown patient";

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
      <aside onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Invoice Details</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xl font-semibold text-white">
              {getInitials(patientName)}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-xl font-semibold text-slate-900">{patientName}</h3>
              <p className="mb-1.5 text-sm text-slate-500">{invoiceNumber(invoice)}</p>
              <StatusBadge status={invoice.status} />
            </div>
          </div>

          <div className="space-y-1">
            <InfoRow icon={Hash} label="Invoice number" value={invoiceNumber(invoice)} />
            <InfoRow icon={FileText} label="Description" value={invoice.description} />
            <InfoRow icon={IndianRupee} label="Amount" value={formatMoney(invoice.amount)} />
            <InfoRow icon={BadgeCheck} label="Status" value={invoice.status} />
            <InfoRow icon={CalendarDays} label="Invoice date" value={formatDate(invoice.createdAt)} />
          </div>
        </div>

        <div className="flex gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={() => onEdit(invoice)} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg">
            <Pencil className="h-4 w-4" /> Edit
          </button>
          <button onClick={() => onDelete(invoice)} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 py-2.5 text-sm font-medium text-red-600 transition hover:-translate-y-0.5 hover:bg-red-600 hover:text-white hover:shadow-lg">
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      </aside>
    </div>
  );
}
