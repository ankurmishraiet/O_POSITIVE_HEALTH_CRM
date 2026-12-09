import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  X, Phone, Mail, MapPin, Stethoscope, Megaphone, Layers, IndianRupee, UserRound,
  CalendarDays, Pencil, Trash2, UserCheck, CalendarPlus, CheckCircle2, ArrowRightLeft,
  MessageCircle, BellPlus, Sparkles, FileText, FilePlus2,
} from "lucide-react";
import StatusBadge from "./components/StatusBadge";
import ScoreBadge from "./components/ScoreBadge";
import AiSuggestion from "./components/AiSuggestion";
import AddFollowUp from "../FollowUps/AddFollowUp";
import CompleteFollowUp from "../FollowUps/CompleteFollowUp";
import AddReminder from "../Reminders/AddReminder";
import ConvertLead from "./ConvertLead";
import AddEstimate from "../Estimates/AddEstimate";
import EstimateDetails from "../Estimates/EstimateDetails";
import EstimateBadge from "../Estimates/components/EstimateBadge";
import { getLead } from "../../services/LeadService";
import { getFollowUps } from "../../services/FollowUpService";
import { getEstimates } from "../../services/EstimateService";
import { getInitials, formatDate, formatCurrency, isMissed, whatsappLink, toInputDate } from "./leadHelpers";
import { formatTime } from "../Appointments/appointmentHelpers";

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-slate-50">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="break-words text-sm font-medium text-slate-900">{value || "Not added"}</p>
      </div>
    </div>
  );
}

function Section({ title, action, children }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h4>
        {action}
      </div>
      {children}
    </section>
  );
}

// onEdit and onDelete are optional, so the drawer can also be opened from the Follow-ups page
export default function LeadDetails({ leadId, onClose, onEdit, onDelete, onChanged }) {
  const [lead, setLead] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [estimates, setEstimates] = useState([]);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [converting, setConverting] = useState(false);
  const [estimateForm, setEstimateForm] = useState(null);
  const [viewingEstimate, setViewingEstimate] = useState(null);
  const [followUpForm, setFollowUpForm] = useState(null);
  const [addingReminder, setAddingReminder] = useState(false);
  const [completing, setCompleting] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getLead(leadId), getFollowUps("", leadId), getEstimates({ lead: leadId })])
      .then(([leadData, list, estimateList]) => {
        if (cancelled) return;
        setLead(leadData);
        setFollowUps(list);
        setEstimates(estimateList);
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [leadId, refreshKey]);

  useEffect(() => {
    const closeOnEsc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEsc);
    return () => window.removeEventListener("keydown", closeOnEsc);
  }, [onClose]);

  const refresh = () => {
    setRefreshKey((key) => key + 1);
    onChanged?.();
  };

  const afterFollowUpSave = () => {
    setFollowUpForm(null);
    setCompleting(null);
    refresh();
  };

  const afterConvert = () => {
    setConverting(false);
    refresh();
  };

  const afterEstimateSave = () => {
    setEstimateForm(null);
    refresh();
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
      <aside onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Lead Details</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && <p className="mx-6 mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        {!lead ? (
          !error && (
            <div className="space-y-3 p-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          )
        ) : (
          <>
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xl font-semibold text-white">
                  {getInitials(lead.name)}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-xl font-semibold text-slate-900">{lead.name}</h3>
                  <p className="mb-1.5 text-sm text-slate-500">Added on {formatDate(lead.createdAt)}</p>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={lead.status} />
                    <ScoreBadge label={lead.scoreLabel} score={lead.score} />
                  </div>
                </div>
              </div>

              {lead.scoreReasons?.length > 0 && (
                <p className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-500" />
                  AI score based on: {lead.scoreReasons.join(", ")}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={whatsappLink(lead.phone, `Hello ${lead.name}, `)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 py-2 text-sm font-medium text-emerald-700 transition hover:-translate-y-0.5 hover:bg-emerald-500 hover:text-white hover:shadow-lg"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
                <button
                  onClick={() => setAddingReminder(true)}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-50 py-2 text-sm font-medium text-blue-700 transition hover:-translate-y-0.5 hover:bg-blue-600 hover:text-white hover:shadow-lg"
                >
                  <BellPlus className="h-4 w-4" /> Reminder
                </button>
              </div>

              {lead.patient ? (
                <div className="space-y-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  <Link to="/patients" className="flex items-center gap-2 font-medium hover:underline">
                    <UserCheck className="h-4 w-4" /> Converted to patient {lead.patient.name} on {formatDate(lead.convertedAt)}
                  </Link>
                  {lead.appointment && (
                    <Link to={`/appointments?date=${toInputDate(lead.appointment.date)}`} className="flex items-center gap-2 hover:underline">
                      <CalendarDays className="h-4 w-4" /> {lead.appointment.type} on {formatDate(lead.appointment.date)} at {formatTime(lead.appointment.time)} ({lead.appointment.status})
                    </Link>
                  )}
                </div>
              ) : (
                !["Lost", "Not Interested"].includes(lead.status) && (
                  <button
                    onClick={() => setConverting(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg"
                  >
                    <UserCheck className="h-4 w-4" /> Convert to Patient
                  </button>
                )
              )}

              <div className="grid gap-1 sm:grid-cols-2">
                <InfoRow icon={Phone} label="Phone" value={lead.phone} />
                <InfoRow icon={Mail} label="Email" value={lead.email} />
                <InfoRow icon={MapPin} label="City" value={lead.city} />
                <InfoRow icon={Stethoscope} label="Treatment" value={lead.treatment} />
                <InfoRow icon={Megaphone} label="Source" value={lead.source} />
                <InfoRow icon={Layers} label="Stage" value={lead.stage} />
                <InfoRow icon={IndianRupee} label="Expected revenue" value={formatCurrency(lead.expectedRevenue)} />
                <InfoRow icon={UserRound} label="Assigned to" value={lead.assignedTo?.name || "Unassigned"} />
              </div>

              {lead.status === "Lost" && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Lost reason: {lead.lostReason}</p>}
              {lead.notes && <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">{lead.notes}</p>}

              <AiSuggestion lead={lead} onUse={setFollowUpForm} />

              <Section
                title={`Follow-ups (${followUps.length})`}
                action={
                  <button onClick={() => setFollowUpForm({})} className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800">
                    <CalendarPlus className="h-4 w-4" /> Add
                  </button>
                }
              >
                {followUps.length === 0 ? (
                  <p className="text-sm text-slate-400">No follow-ups yet</p>
                ) : (
                  <ul className="space-y-2">
                    {followUps.map((item) => (
                      <li key={item._id} className="flex items-start gap-3 rounded-lg border border-slate-100 p-3 transition hover:border-blue-300 hover:bg-blue-50">
                        <CalendarDays className={`mt-0.5 h-4 w-4 shrink-0 ${isMissed(item) ? "text-red-500" : "text-slate-400"}`} />
                        <div className="min-w-0 flex-1 text-sm">
                          <p className="font-medium text-slate-900">
                            {item.type} on {formatDate(item.dueDate)}
                            {isMissed(item) && <span className="ml-2 text-xs text-red-600">Missed</span>}
                          </p>
                          <p className="text-slate-500">{item.status === "Completed" ? item.outcome : item.note || "No note"}</p>
                        </div>
                        {item.status === "Pending" ? (
                          <button onClick={() => setCompleting(item)} title="Mark completed" className="rounded-md p-1 text-slate-400 transition hover:bg-emerald-600 hover:text-white">
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-emerald-600">Done</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </Section>

              <Section
                title={`Estimates (${estimates.length})`}
                action={
                  <button onClick={() => setEstimateForm({})} className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800">
                    <FilePlus2 className="h-4 w-4" /> Add
                  </button>
                }
              >
                {estimates.length === 0 ? (
                  <p className="text-sm text-slate-400">No estimates yet</p>
                ) : (
                  <ul className="space-y-2">
                    {estimates.map((estimate) => (
                      <li
                        key={estimate._id}
                        onClick={() => setViewingEstimate(estimate)}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-100 p-3 transition hover:border-blue-300 hover:bg-blue-50"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                        <div className="min-w-0 flex-1 text-sm">
                          <p className="font-medium text-slate-900">{estimate.estimateNo} · {formatCurrency(estimate.total)}</p>
                          <p className="truncate text-slate-500">{estimate.treatment}</p>
                        </div>
                        <EstimateBadge estimate={estimate} />
                      </li>
                    ))}
                  </ul>
                )}
              </Section>

              {lead.assignmentHistory?.length > 0 && (
                <Section title="Assignment history">
                  <ul className="space-y-2">
                    {[...lead.assignmentHistory].reverse().map((entry) => (
                      <li key={entry._id} className="flex items-start gap-3 text-sm">
                        <ArrowRightLeft className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <p className="text-slate-600">
                          {entry.from ? `${entry.from.name} → ` : ""}
                          <span className="font-medium text-slate-900">{entry.to?.name || "Removed user"}</span>
                          <span className="block text-xs text-slate-400">
                            {entry.method} · {formatDate(entry.at)}{entry.by ? ` · by ${entry.by.name}` : ""}
                          </span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}
            </div>

            {(onEdit || onDelete) && (
              <div className="flex gap-3 border-t border-slate-100 px-6 py-4">
                {onEdit && (
                  <button onClick={() => onEdit(lead)} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg">
                    <Pencil className="h-4 w-4" /> Edit
                  </button>
                )}
                {onDelete && (
                  <button onClick={() => onDelete(lead)} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 py-2.5 text-sm font-medium text-red-600 transition hover:-translate-y-0.5 hover:bg-red-600 hover:text-white hover:shadow-lg">
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </aside>

      {followUpForm && <AddFollowUp leadId={lead._id} initial={followUpForm} onClose={() => setFollowUpForm(null)} onSaved={afterFollowUpSave} />}
      {addingReminder && (
        <AddReminder
          lead={lead}
          onClose={() => setAddingReminder(false)}
          onSaved={() => {
            setAddingReminder(false);
            onChanged?.();
          }}
        />
      )}
      {converting && <ConvertLead lead={lead} onClose={() => setConverting(false)} onSaved={afterConvert} />}
      {estimateForm && (
        <AddEstimate estimate={estimateForm._id ? estimateForm : null} lead={lead} onClose={() => setEstimateForm(null)} onSaved={afterEstimateSave} />
      )}
      {viewingEstimate && (
        <EstimateDetails
          key={viewingEstimate._id}
          estimate={viewingEstimate}
          onClose={() => setViewingEstimate(null)}
          onEdit={(estimate) => {
            setViewingEstimate(null);
            setEstimateForm(estimate);
          }}
          onChanged={refresh}
        />
      )}
      {completing && <CompleteFollowUp followUp={{ ...completing, lead }} onClose={() => setCompleting(null)} onSaved={afterFollowUpSave} />}
    </div>
  );
}
