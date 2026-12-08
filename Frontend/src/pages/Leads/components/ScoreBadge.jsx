import { Flame } from "lucide-react";
import { SCORE_STYLES } from "../leadHelpers";

export default function ScoreBadge({ label, score }) {
  if (!label) return null;

  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${SCORE_STYLES[label]}`}>
      <Flame className="h-3 w-3" /> {label} · {score}
    </span>
  );
}
