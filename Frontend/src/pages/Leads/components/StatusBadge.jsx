import { STATUS_STYLES } from "../leadHelpers";

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
