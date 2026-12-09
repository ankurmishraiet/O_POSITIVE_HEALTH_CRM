import { ChevronLeft, ChevronRight, UserRound } from "lucide-react";
import StatusBadge from "./StatusBadge";
import ScoreBadge from "./ScoreBadge";
import { STAGES, STAGE_STYLES, formatCurrency } from "../leadHelpers";

export default function LeadPipeline({ leads, onView, onMove }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {STAGES.map((stage, index) => {
        const items = leads.filter((lead) => lead.stage === stage);
        const value = items.reduce((total, lead) => total + (lead.expectedRevenue || 0), 0);

        return (
          <section key={stage} className={`flex flex-col rounded-xl border-t-4 bg-slate-100/70 p-3 ${STAGE_STYLES[stage]}`}>
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className="font-semibold text-slate-900">
                {stage} <span className="ml-1 text-sm font-normal text-slate-500">({items.length})</span>
              </h3>
              <span className="text-xs font-medium text-slate-500">{formatCurrency(value)}</span>
            </div>

            <div className="max-h-[65vh] flex-1 space-y-3 overflow-y-auto">
              {items.length === 0 && <p className="py-8 text-center text-sm text-slate-400">No leads here</p>}

              {items.map((lead) => (
                <article
                  key={lead._id}
                  onClick={() => onView(lead)}
                  className="group cursor-pointer rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-400 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-slate-900 group-hover:text-blue-600">{lead.name}</p>
                    <StatusBadge status={lead.status} />
                  </div>
                  <p className="mt-1 truncate text-sm text-slate-500">{lead.treatment || "No treatment added"}</p>
                  <div className="mt-2">
                    <ScoreBadge label={lead.scoreLabel} score={lead.score} />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <UserRound className="h-3.5 w-3.5" /> {lead.assignedTo?.name || "Unassigned"}
                    </span>
                    <span className="font-medium text-slate-700">{formatCurrency(lead.expectedRevenue)}</span>
                  </div>

                  <div className="mt-3 flex justify-between border-t border-slate-100 pt-2">
                    <MoveButton disabled={index === 0} onClick={() => onMove(lead, STAGES[index - 1])} title={`Move to ${STAGES[index - 1]}`}>
                      <ChevronLeft className="h-4 w-4" />
                    </MoveButton>
                    <MoveButton disabled={index === STAGES.length - 1} onClick={() => onMove(lead, STAGES[index + 1])} title={`Move to ${STAGES[index + 1]}`}>
                      <ChevronRight className="h-4 w-4" />
                    </MoveButton>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function MoveButton({ disabled, onClick, title, children }) {
  if (disabled) return <span />;

  return (
    <button
      title={title}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="rounded-md p-1 text-slate-400 transition hover:bg-blue-600 hover:text-white"
    >
      {children}
    </button>
  );
}
