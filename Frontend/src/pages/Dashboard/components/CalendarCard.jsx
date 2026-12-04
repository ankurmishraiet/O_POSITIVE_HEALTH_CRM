// Month calendar. Use the arrows to change the month and click a day to select it.
// A small dot under a day means that day has appointments. Clicking it opens them.

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getDashboardCalendar } from "../../../services/DashboardService";
import Panel from "./Panel";

const WEEK_DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

// Returns true if both dates are the same day
function isSameDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

// Makes text like 2026-12-04 for the URL (local date, not UTC)
function toInputDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export default function CalendarCard() {
  const today = new Date();
  const navigate = useNavigate();
  const [shownMonth, setShownMonth] = useState(new Date()); // month we are showing
  const [selectedDay, setSelectedDay] = useState(new Date()); // day with blue circle
  const [counts, setCounts] = useState({ key: "", days: {} }); // appointments per day

  const year = shownMonth.getFullYear();
  const month = shownMonth.getMonth();
  const monthKey = `${year}-${month}`;

  // Load the appointment counts whenever the shown month changes
  useEffect(() => {
    getDashboardCalendar(year, month + 1)
      .then((data) => setCounts({ key: monthKey, days: data.days }))
      .catch(() => setCounts({ key: monthKey, days: {} }));
  }, [year, month, monthKey]);

  // Ignore counts that belong to a different month
  const appointmentDays = counts.key === monthKey ? counts.days : {};

  const firstWeekDay = new Date(year, month, 1).getDay(); // 0 = Sunday, 1 = Monday ...
  const totalDays = new Date(year, month + 1, 0).getDate(); // how many days in this month

  // Make a list of all the days to show in the grid
  const days = [];

  // 1) Grey days of the previous month (to fill the first row)
  for (let i = firstWeekDay; i > 0; i--) {
    days.push({ date: new Date(year, month, 1 - i), thisMonth: false });
  }

  // 2) Days of this month
  for (let day = 1; day <= totalDays; day++) {
    days.push({ date: new Date(year, month, day), thisMonth: true });
  }

  // 3) Grey days of the next month (to fill the last row)
  let nextDay = 1;
  while (days.length % 7 !== 0) {
    days.push({ date: new Date(year, month + 1, nextDay), thisMonth: false });
    nextDay = nextDay + 1;
  }

  // step = -1 for previous month, +1 for next month
  const changeMonth = (step) => {
    setShownMonth(new Date(year, month + step, 1));
  };

  const title = shownMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <Panel>
      {/* Month name and arrows */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        <div className="flex items-center gap-1">
          <button onClick={() => changeMonth(-1)} aria-label="Previous month" className="rounded p-1 text-slate-500 hover:bg-slate-100">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={() => changeMonth(1)} aria-label="Next month" className="rounded p-1 text-slate-500 hover:bg-slate-100">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {/* SUN MON TUE ... */}
        {WEEK_DAYS.map((name) => (
          <span key={name} className="pb-1 text-[10px] font-medium text-slate-400">
            {name}
          </span>
        ))}

        {/* The day numbers */}
        {days.map((item) => {
          // Normal style
          let style = "text-slate-700 hover:bg-slate-100";

          // Previous and next month days are grey
          if (!item.thisMonth) style = "text-slate-300 hover:bg-slate-50";

          // Today has a blue border
          if (isSameDay(item.date, today)) style = "font-semibold text-blue-600 ring-1 ring-blue-300";

          // Selected day has a blue circle
          const isSelected = isSameDay(item.date, selectedDay);
          if (isSelected) style = "bg-blue-600 font-semibold text-white";

          // Number of appointments on this day (only for the shown month)
          const count = item.thisMonth ? appointmentDays[item.date.getDate()] : 0;

          return (
            <button
              key={item.date.toISOString()}
              onClick={() => {
                setSelectedDay(item.date);
                // Open that day's appointments only when the day has some
                if (count > 0) navigate(`/appointments?date=${toInputDate(item.date)}`);
              }}
              title={count ? `${count} appointment${count > 1 ? "s" : ""}` : undefined}
              className={`relative mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs ${style}`}
            >
              {item.date.getDate()}
              {count > 0 && (
                <span
                  className={`absolute bottom-0.5 h-1 w-1 rounded-full ${isSelected ? "bg-white" : "bg-blue-500"}`}
                />
              )}
            </button>
          );
        })}
      </div>
    </Panel>
  );
}