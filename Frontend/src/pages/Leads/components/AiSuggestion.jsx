import { useState } from "react";
import { Sparkles, CalendarPlus, MessageCircle, RefreshCw } from "lucide-react";
import { getLeadSuggestion } from "../../../services/CrmAiService";
import { formatDate, whatsappLink } from "../leadHelpers";

const DAY = 24 * 60 * 60 * 1000;
const daysFromToday = (days) => new Date(Date.now() + days * DAY);

// Asks the backend what to do next with this lead; onUse opens the follow-up form pre-filled
export default function AiSuggestion({ lead, onUse }) {
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getLeadSuggestion(lead._id);
      setSuggestion({ ...data, dueDate: daysFromToday(data.daysFromNow) });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-violet-200 bg-violet-50/60 p-4 transition hover:border-violet-400 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-violet-800">
          <Sparkles className="h-4 w-4" /> AI Follow-up Suggestion
        </h4>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-violet-700 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          {suggestion ? "Refresh" : "Suggest"}
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {suggestion && (
        <div className="mt-3 space-y-3 text-sm">
          <p className="text-slate-800">
            <span className="font-semibold">{suggestion.channel}</span> on{" "}
            <span className="font-semibold">{suggestion.daysFromNow === 0 ? "today" : formatDate(suggestion.dueDate)}</span>. {suggestion.reason}
          </p>

          <ul className="list-disc space-y-1 pl-5 text-slate-700">
            {suggestion.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          <p className="rounded-lg bg-white p-3 text-slate-600 italic">"{suggestion.message}"</p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onUse({ dueDate: suggestion.dueDate, type: suggestion.channel, note: suggestion.points.join("; ") })}
              className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-violet-700 ring-1 ring-violet-200 transition hover:bg-violet-600 hover:text-white"
            >
              <CalendarPlus className="h-3.5 w-3.5" /> Add as follow-up
            </button>
            <a
              href={whatsappLink(lead.phone, suggestion.message)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-500 hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Send on WhatsApp
            </a>
          </div>

          {suggestion.source === "rules" && (
            <p className="text-xs text-slate-400">Basic suggestion. Add GEMINI_API_KEY in the backend for AI suggestions.</p>
          )}
        </div>
      )}
    </section>
  );
}
