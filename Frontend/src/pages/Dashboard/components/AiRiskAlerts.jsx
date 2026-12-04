import { Link } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import Panel from "./Panel";

// Red box for High risk, yellow for Medium
const STYLES = {
  High: { box: "border-red-100 bg-red-50 hover:border-red-300", text: "text-red-600" },
  Medium: { box: "border-amber-100 bg-amber-50 hover:border-amber-300", text: "text-amber-600" },
};

export default function AiRiskAlerts({ items }) {
  return (
    <Panel title="AI Patient Risk Alerts" linkText="View all" linkTo="/patients">
      {items.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No risk alerts</p>}

      <ul className="space-y-2">
        {items.map((item) => {
          const style = STYLES[item.riskLevel] || STYLES.Medium;

          return (
            <li key={item._id}>
              <Link to="/patients" className={`flex items-center gap-3 rounded-lg border p-3 transition hover:shadow-sm ${style.box}`}>
                <TriangleAlert className={`h-5 w-5 shrink-0 ${style.text}`} />
                <div className="min-w-0">
                  <p className={`text-xs font-semibold ${style.text}`}>{item.riskLevel} Risk</p>
                  <p className="text-sm font-medium text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.riskNote}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}