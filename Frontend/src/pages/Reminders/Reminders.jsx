import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BellPlus, BellOff, RefreshCw, AlertCircle, Info } from "lucide-react";
import ReminderTable from "./components/ReminderTable";
import AddReminder from "./AddReminder";
import {
  getReminders,
  getReminderStats,
  markReminderDone,
  deleteReminder,
  sendReminderWhatsApp,
  runReminderCheck,
} from "../../services/ReminderService";

const TABS = [
  { id: "today", label: "Today", active: "bg-blue-600 text-white" },
  { id: "upcoming", label: "Upcoming", active: "bg-indigo-600 text-white" },
  { id: "overdue", label: "Overdue", active: "bg-red-600 text-white" },
  { id: "done", label: "Done", active: "bg-emerald-600 text-white" },
];
const TYPES = ["Appointment", "Follow-up", "Custom"];

export default function Reminders() {
  const [params, setParams] = useSearchParams();
  const view = TABS.some((t) => t.id === params.get("view")) ? params.get("view") : "today";

  const [type, setType] = useState("");
  const [reminders, setReminders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [form, setForm] = useState(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([getReminders(view, type), getReminderStats()])
      .then(([list, counts]) => {
        if (cancelled) return;
        setReminders(list);
        setStats(counts);
        setError("");
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [view, type, refreshKey]);

  const reload = () => setRefreshKey((key) => key + 1);

  // Runs a row action, then refreshes the list
  const run = (action) => async (reminder) => {
    try {
      await action(reminder);
      reload();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = run(async (reminder) => {
    if (window.confirm(`Delete reminder "${reminder.title}"?`)) await deleteReminder(reminder._id);
  });

  const checkNow = async () => {
    setChecking(true);
    await run(runReminderCheck)();
    setChecking(false);
  };

  const afterSave = () => {
    setForm(null);
    reload();
  };

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Reminders</h1>
            <p className="text-sm text-slate-500">Appointment and follow-up reminders are added automatically</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={checkNow}
              disabled={checking}
              className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50 hover:text-blue-600 hover:shadow-lg disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} /> Check now
            </button>
            <button
              onClick={() => setForm({})}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
            >
              <BellPlus className="h-4 w-4" /> New Reminder
            </button>
          </div>
        </div>

        {stats && !stats.whatsappEnabled && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            Automatic WhatsApp is off until the WhatsApp Business API is set up. Use the green WhatsApp button to send messages yourself.
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={reload} className="font-medium underline hover:text-red-900">Try again</button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setParams({ view: tab.id })}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                view === tab.id ? tab.active : "bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-600"
              }`}
            >
              {tab.label}
              <span className={`rounded-full px-2 text-xs ${view === tab.id ? "bg-white/25" : "bg-slate-100"}`}>{stats ? stats[tab.id] : "-"}</span>
            </button>
          ))}

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="ml-auto rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition hover:border-blue-300 focus:border-blue-500"
          >
            <option value="">All types</option>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-16 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : reminders.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <BellOff className="h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-900">No reminders here</p>
            <p className="text-sm text-slate-500">New ones appear when appointments and follow-ups come close.</p>
          </div>
        ) : (
          <ReminderTable
            reminders={reminders}
            whatsappEnabled={stats?.whatsappEnabled}
            onDone={run((r) => markReminderDone(r._id))}
            onEdit={(reminder) => setForm({ reminder })}
            onDelete={handleDelete}
            onSendWhatsApp={run((r) => sendReminderWhatsApp(r._id))}
          />
        )}
      </div>

      {form && <AddReminder reminder={form.reminder} onClose={() => setForm(null)} onSaved={afterSave} />}
    </div>
  );
}
