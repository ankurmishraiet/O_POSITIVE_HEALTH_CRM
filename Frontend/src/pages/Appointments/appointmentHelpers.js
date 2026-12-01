export const APPOINTMENT_TYPES = ["Consultation", "Follow-up", "ECG Review", "Check-up"];
export const STATUSES = ["Confirmed", "Pending", "Cancelled"];
export const QUEUE_STATUSES = ["Waiting", "In Consultation", "Completed", "No Show"];

export const STATUS_STYLES = {
  Confirmed: "bg-emerald-50 text-emerald-600 ring-emerald-200",
  Pending: "bg-amber-50 text-amber-600 ring-amber-200",
  Cancelled: "bg-red-50 text-red-600 ring-red-200",
};

export const QUEUE_STYLES = {
  Waiting: "bg-slate-100 text-slate-600",
  "In Consultation": "bg-blue-50 text-blue-600",
  Completed: "bg-emerald-50 text-emerald-600",
  "No Show": "bg-red-50 text-red-600",
};

// "2026-12-01T00:00:00.000Z" becomes "01 Dec 2026"
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// "14:05" becomes "2:05 PM"
export function formatTime(time) {
  const [hour, minute] = time.split(":").map(Number);
  const suffix = hour >= 12 ? "PM" : "AM";
  return (hour % 12 || 12) + ":" + String(minute).padStart(2, "0") + " " + suffix;
}

// Gives the "2026-12-01" format that the date input needs
export function toInputDate(dateString) {
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}