// "Patient Queue Status" donut chart.
// The ring is a CSS conic-gradient (a circle painted in coloured slices),
// so we do not need any chart library.

import Panel from "./Panel";

// Colour for each status
const COLORS = {
  Waiting: "#3b82f6",
  "In Consultation": "#14b8a6",
  Completed: "#86efac",
  "No Show": "#f87171",
};

export default function PatientQueue({ queue }) {
  const total = queue.total;

  // Make the colour text for the ring
  // Example result: "#3b82f6 0% 33%, #14b8a6 33% 71%, ..."
  let ringColors = "";
  let start = 0;
  for (const item of queue.breakdown) {
    const end = start + (total ? (item.count / total) * 100 : 0);
    ringColors = ringColors + COLORS[item.status] + " " + start + "% " + end + "%, ";
    start = end;
  }
  ringColors = ringColors.slice(0, -2); // remove the last comma and space

  // Grey ring when there are no patients today
  const ring = total ? "conic-gradient(" + ringColors + ")" : "#e2e8f0";

  return (
    <Panel title="Patient Queue Status" linkText="View all" linkTo="/patients">
      <div className="flex items-center gap-4">
        {/* The ring */}
        <div className="relative h-36 w-36 shrink-0 rounded-full" style={{ background: ring }}>
          {/* White circle in the middle makes it look like a donut */}
          <div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-white">
            <span className="text-xs text-slate-500">Total</span>
            <span className="text-2xl font-bold text-slate-900">{total}</span>
          </div>
        </div>

        {/* Names and numbers next to the ring */}
        <ul className="min-w-0 flex-1 space-y-2">
          {queue.breakdown.map((item) => (
            <li key={item.status} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: COLORS[item.status] }} />
                {item.status}
              </span>
              <span className="whitespace-nowrap font-medium text-slate-900">
                {item.count} ({item.percent}%)
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Wait times */}
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs">
        <div>
          <p className="text-slate-500">Average Wait Time</p>
          <p className="text-base font-bold text-slate-900">{queue.averageWait} mins</p>
        </div>
        <div>
          <p className="text-slate-500">Longest Wait Time</p>
          <p className="text-base font-bold text-slate-900">{queue.longestWait} mins</p>
        </div>
      </div>
    </Panel>
  );
}