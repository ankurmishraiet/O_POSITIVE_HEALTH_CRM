import { STATUS_STYLES } from "../treatmentPlanHelpers";

export default function StatusBadge({ status }) {
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
