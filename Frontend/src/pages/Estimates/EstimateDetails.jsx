import { useEffect, useState } from "react";
import { X, Printer, MessageCircle, CheckCircle2, XCircle, Pencil, Trash2 } from "lucide-react";
import EstimateBadge from "./components/EstimateBadge";
import { updateEstimateStatus, deleteEstimate } from "../../services/EstimateService";
import { formatCurrency, formatDate, whatsappLink } from "../Leads/leadHelpers";
import { estimateMessage, printEstimate, isLocked } from "./estimateHelpers";

const BUTTON = "flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60";

export default function EstimateDetails({ estimate: initial, onClose, onEdit, onChanged }) {
  const [estimate, setEstimate] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const closeOnEsc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEsc);
    return () => window.removeEventListener("keydown", closeOnEsc);
  }, [onClose]);

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = (status) =>
    run(async () => {
      setEstimate(await updateEstimateStatus(estimate._id, status));
      onChanged();
    });

  // Opening WhatsApp marks a draft as sent
  const sendOnWhatsApp = () => {
    if (estimate.status === "Draft") changeStatus("Sent");
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete estimate ${estimate.estimateNo}?`)) return;
    run(async () => {
      await deleteEstimate(estimate._id);
      onChanged();
      onClose();
    });
  };

  const handlePrint = () => {
    try {
      printEstimate(estimate);
    } catch (e) {
      setError(e.message);
    }
  };

  const locked = isLocked(estimate);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4"
    >
      <div onClick={(e) => e.stopPropagation()} className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{estimate.estimateNo}</h2>
            <p className="text-sm text-slate-500">
              {estimate.lead?.name} · {estimate.lead?.phone}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-slate-900">{estimate.treatment}</p>
            <EstimateBadge estimate={estimate} />
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200">
            {estimate.items.map((item, i) => (
              <div key={i} className="flex justify-between border-b border-slate-100 px-4 py-2.5 text-sm transition hover:bg-blue-50">
                <span className="text-slate-700">{item.description}</span>
                <span className="font-medium text-slate-900">{formatCurrency(item.amount)}</span>
              </div>
            ))}
            <div className="space-y-1 bg-slate-50 px-4 py-3 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatCurrency(estimate.subtotal)}</span>
              </div>
              {estimate.discount > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Discount</span>
                  <span>- {formatCurrency(estimate.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-slate-900">
                <span>Total</span>
                <span className="text-blue-600">{formatCurrency(estimate.total)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm text-slate-500">
            <p>Created: <span className="text-slate-900">{formatDate(estimate.createdAt)}</span></p>
            <p>Valid until: <span className="text-slate-900">{formatDate(estimate.validUntil)}</span></p>
            <p>By: <span className="text-slate-900">{estimate.createdBy?.name || "-"}</span></p>
            {estimate.sentAt && <p>Sent: <span className="text-slate-900">{formatDate(estimate.sentAt)}</span></p>}
          </div>
          {estimate.notes && <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">{estimate.notes}</p>}
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <div className="grid grid-cols-2 gap-2">
            <button onClick={handlePrint} className={`${BUTTON} bg-slate-100 text-slate-700 hover:bg-slate-800 hover:text-white`}>
              <Printer className="h-4 w-4" /> Print / PDF
            </button>
            <a
              href={whatsappLink(estimate.lead?.phone, estimateMessage(estimate))}
              target="_blank"
              rel="noreferrer"
              onClick={sendOnWhatsApp}
              className={`${BUTTON} bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white`}
            >
              <MessageCircle className="h-4 w-4" /> Send on WhatsApp
            </a>
            {!locked && (
              <>
                <button onClick={() => changeStatus("Accepted")} disabled={busy} className={`${BUTTON} bg-emerald-600 text-white hover:bg-emerald-700`}>
                  <CheckCircle2 className="h-4 w-4" /> Accepted
                </button>
                <button onClick={() => changeStatus("Rejected")} disabled={busy} className={`${BUTTON} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}>
                  <XCircle className="h-4 w-4" /> Rejected
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex gap-3 border-t border-slate-100 px-6 py-4">
          {!locked && (
            <button onClick={() => onEdit(estimate)} className={`${BUTTON} flex-1 bg-blue-600 text-white hover:bg-blue-700`}>
              <Pencil className="h-4 w-4" /> Edit
            </button>
          )}
          <button onClick={handleDelete} disabled={busy} className={`${BUTTON} flex-1 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}>
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}
