import { Target, Trophy } from "lucide-react";
import { getInitials } from "../../Leads/leadHelpers";
import { TARGET_FIELDS, roleLabel, progressColor } from "../teamHelpers";

const CELL = "border-t border-slate-100 px-4 py-3";
const MEDALS = ["text-amber-500", "text-slate-400", "text-orange-600"];

function Metric({ member, field }) {
  const actual = member[field.key];
  const target = member.target?.[field.key];
  const progress = member.progress[field.key];

  return (
    <div className="min-w-[120px]">
      <p className="text-sm font-medium text-slate-900">
        {field.format(actual)}
        {target > 0 && <span className="font-normal text-slate-400"> / {field.format(target)}</span>}
      </p>
      {progress !== undefined && (
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className={`h-full rounded-full transition-all duration-500 ${progressColor(progress)}`} style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

export default function PerformanceTable({ team, canSetTargets, onSetTarget }) {
  const headings = ["Rank", "Member", "Leads", ...TARGET_FIELDS.map((f) => f.label.split(" (")[0]), "Missed", "Estimates", "Score", ...(canSetTargets ? [""] : [])];

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[1050px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            {headings.map((heading, i) => (
              <th key={i} className="px-4 py-3 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {team.map((member) => (
            <tr key={member._id} className="group transition-all duration-200 hover:relative hover:z-10 hover:scale-[1.01] hover:bg-blue-50 hover:shadow-lg">
              <td className={`${CELL} group-hover:shadow-[inset_4px_0_0_0_#2563eb]`}>
                {member.rank <= MEDALS.length && member.score > 0 ? (
                  <Trophy className={`h-5 w-5 ${MEDALS[member.rank - 1]}`} />
                ) : (
                  <span className="text-sm font-semibold text-slate-500">#{member.rank}</span>
                )}
              </td>
              <td className={CELL}>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
                    {getInitials(member.name)}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 group-hover:text-blue-600">{member.name}</p>
                    <p className="text-xs capitalize text-slate-500">{roleLabel(member.role)}</p>
                  </div>
                </div>
              </td>
              <td className={`${CELL} text-sm text-slate-700`}>{member.leadsAssigned}</td>
              {TARGET_FIELDS.map((field) => (
                <td key={field.key} className={CELL}>
                  <Metric member={member} field={field} />
                </td>
              ))}
              <td className={`${CELL} text-sm ${member.followUpsMissed ? "font-medium text-red-600" : "text-slate-400"}`}>{member.followUpsMissed}</td>
              <td className={`${CELL} text-sm text-slate-700`}>
                {member.estimatesSent} <span className="text-xs text-slate-400">sent</span> · {member.estimatesAccepted} <span className="text-xs text-slate-400">won</span>
              </td>
              <td className={CELL}>
                {member.score === null ? (
                  <span className="text-xs text-slate-400">No target</span>
                ) : (
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold text-white ${progressColor(member.score)}`}>{member.score}%</span>
                )}
              </td>
              {canSetTargets && (
                <td className={CELL}>
                  {member.inSalesTeam ? (
                    <button
                      onClick={() => onSetTarget(member)}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-blue-600 transition hover:scale-105 hover:bg-blue-600 hover:text-white"
                    >
                      <Target className="h-4 w-4" /> Target
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400" title="Targets are only for sales team roles">Not in sales team</span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
