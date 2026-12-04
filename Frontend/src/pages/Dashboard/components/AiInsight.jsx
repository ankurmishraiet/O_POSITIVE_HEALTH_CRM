// "AI Clinical Assistant" box inside the welcome banner.
// Clicking the button shows a demo summary. The real AI call can be added later.

import { useState } from "react";
import { Sparkles } from "lucide-react";

export default function AiInsight() {
  const [summary, setSummary] = useState("");

  const handleGenerate = () => {
    setSummary(
      "Today: 42 patients, 3 emergency alerts. Rakesh Patel (High BP + Diabetic) needs attention first. 26 lab reports are waiting for your review."
    );
  };

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-2 hover:scale-[1.02] hover:border-blue-400 hover:shadow-xl lg:max-w-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-semibold text-slate-900">AI Clinical Assistant</h3>
        </div>
        <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600">BETA</span>
      </div>

      <p className="mt-2 text-xs text-slate-500">Your AI assistant for smarter clinical decisions and summaries.</p>

      <div className="mt-3 rounded-lg bg-blue-50/60 p-3">
        <p className="text-xs font-semibold text-slate-800">AI Patient Summary Generator</p>
        {summary ? (
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{summary}</p>
        ) : (
          <p className="mt-1 text-xs text-slate-500">Generate concise patient summaries with AI.</p>
        )}
        <button
          onClick={handleGenerate}
          className="mt-3 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
        >
          {summary ? "Regenerate Summary" : "Generate Summary"}
        </button>
      </div>
    </div>
  );
}
