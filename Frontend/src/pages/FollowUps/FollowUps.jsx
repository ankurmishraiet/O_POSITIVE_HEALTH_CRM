import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarPlus, CalendarCheck, AlertCircle } from "lucide-react";
import FollowUpTable from "./components/FollowUpTable";
import AddFollowUp from "./AddFollowUp";
import CompleteFollowUp from "./CompleteFollowUp";
import LeadDetails from "../Leads/LeadDetails";
import { getFollowUps, getFollowUpStats, deleteFollowUp } from "../../services/FollowUpService";

const TABS = [
  { id: "today", label: "Today", active: "bg-blue-600 text-white" },
  { id: "upcoming", label: "Upcoming", active: "bg-indigo-600 text-white" },
  { id: "missed", label: "Missed", active: "bg-red-600 text-white" },
  { id: "pending", label: "All Pending", active: "bg-amber-500 text-white" },
  { id: "completed", label: "Completed", active: "bg-emerald-600 text-white" },
];

export default function FollowUps() {
  const [params, setParams] = useSearchParams();
  const view = TABS.some((t) => t.id === params.get("view")) ? params.get("view") : "today";

  const [followUps, setFollowUps] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [adding, setAdding] = useState(false);
  const [rescheduling, setRescheduling] = useState(null);
  const [completing, setCompleting] = useState(null);
  const [viewingLeadId, setViewingLeadId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([getFollowUps(view), getFollowUpStats()])
      .then(([list, counts]) => {
        if (cancelled) return;
        setFollowUps(list);
        setStats(counts);
        setError("");
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [view, refreshKey]);

  const reload = () => setRefreshKey((key) => key + 1);

  const afterSave = () => {
    setAdding(false);
    setRescheduling(null);
    setCompleting(null);
    reload();
  };

  const handleDelete = async (followUp) => {
    if (!window.confirm(`Delete this follow-up for ${followUp.lead?.name || "this lead"}?`)) return;
    try {
      await deleteFollowUp(followUp._id);
      reload();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Follow-ups</h1>
            <p className="text-sm text-slate-500">
              {stats ? `${stats.today} due today, ${stats.missed} missed` : "Track every call and visit with your leads"}
            </p>
          </div>
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
          >
            <CalendarPlus className="h-4 w-4" /> New Follow-up
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={reload} className="font-medium underline hover:text-red-900">Try again</button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setParams({ view: tab.id })}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                view === tab.id ? tab.active : "bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-600"
              }`}
            >
              {tab.label}
              <span className={`rounded-full px-2 text-xs ${view === tab.id ? "bg-white/25" : "bg-slate-100"}`}>
                {stats ? stats[tab.id] : "-"}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-16 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : followUps.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <CalendarCheck className="h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-900">Nothing here</p>
            <p className="text-sm text-slate-500">No follow-ups in this list.</p>
          </div>
        ) : (
          <FollowUpTable
            followUps={followUps}
            onOpenLead={(lead) => setViewingLeadId(lead._id)}
            onComplete={setCompleting}
            onReschedule={setRescheduling}
            onDelete={handleDelete}
          />
        )}
      </div>

      {viewingLeadId && <LeadDetails key={viewingLeadId} leadId={viewingLeadId} onClose={() => setViewingLeadId(null)} onChanged={reload} />}
      {adding && <AddFollowUp onClose={() => setAdding(false)} onSaved={afterSave} />}
      {rescheduling && <AddFollowUp followUp={rescheduling} onClose={() => setRescheduling(null)} onSaved={afterSave} />}
      {completing && <CompleteFollowUp followUp={completing} onClose={() => setCompleting(null)} onSaved={afterSave} />}
    </div>
  );
}
