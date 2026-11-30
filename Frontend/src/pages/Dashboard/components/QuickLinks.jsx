// Shortcut buttons to the main modules.

import { Link } from "react-router-dom";
import { Brain, ChevronRight } from "lucide-react";
import { quickLinks } from "../data/dashboardData";
import Panel from "./Panel";

export default function QuickLinks({ className = "" }) {
  return (
    <Panel title="Quick Links" className={className}>
      {/* 6 small buttons in 3 columns */}
      <div className="grid grid-cols-3 gap-2">
        {quickLinks.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.id}
              to={item.to}
              className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 px-1 py-3 text-center hover:border-blue-300 hover:bg-blue-50"
            >
              <Icon className="h-5 w-5 text-blue-600" />
              <span className="text-[11px] font-medium leading-tight text-slate-700">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Long button at the bottom */}
      <Link
        to="/ai-diagnosis"
        className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3 hover:border-blue-300 hover:bg-blue-50"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Brain className="h-5 w-5 text-purple-600" />
          AI Diagnosis Support
        </span>
        <ChevronRight className="h-4 w-4 text-slate-400" />
      </Link>
    </Panel>
  );
}
