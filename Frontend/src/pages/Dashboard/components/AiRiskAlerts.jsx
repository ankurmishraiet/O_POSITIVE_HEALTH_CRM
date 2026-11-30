// "AI Patient Risk Alerts": red box for High risk, yellow box for Medium risk.

import { TriangleAlert } from "lucide-react";
import { riskAlerts } from "../data/dashboardData";
import Panel from "./Panel";

// Colours for each risk level
const STYLES = {
  High: { box: "border-red-100 bg-red-50", text: "text-red-600" },
  Medium: { box: "border-amber-100 bg-amber-50", text: "text-amber-600" },
};

export default function AiRiskAlerts() {
  return (
    <Panel title="AI Patient Risk Alerts" linkText="View all" linkTo="/patients">
      <ul className="space-y-2">
        {riskAlerts.map((item) => {
          const style = STYLES[item.level];

          return (
            <li key={item.id} className={`flex items-center gap-3 rounded-lg border p-3 ${style.box}`}>
              <TriangleAlert className={`h-5 w-5 shrink-0 ${style.text}`} />
              <div className="min-w-0">
                <p className={`text-xs font-semibold ${style.text}`}>{item.level} Risk</p>
                <p className="text-sm font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">{item.reason}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
