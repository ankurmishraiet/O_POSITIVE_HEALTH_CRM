import { ESTIMATE_STYLES, isExpired } from "../estimateHelpers";

export default function EstimateBadge({ estimate }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${ESTIMATE_STYLES[estimate.status]}`}>{estimate.status}</span>
      {isExpired(estimate) && <span className="rounded-full bg-orange-50 px-2 py-1 text-xs font-medium text-orange-600 ring-1 ring-orange-200">Expired</span>}
    </span>
  );
}
