import { RISK_STYLES } from "../patientHelpers";

export default function RiskBadge({ level }) {
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${RISK_STYLES[level]}`}>
      {level} Risk
    </span>
  );
}