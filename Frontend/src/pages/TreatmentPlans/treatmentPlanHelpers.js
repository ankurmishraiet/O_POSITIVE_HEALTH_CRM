export const STATUSES = ["Active", "On Hold", "Completed"];

export const STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-600 ring-emerald-200",
  "On Hold": "bg-amber-50 text-amber-600 ring-amber-200",
  Completed: "bg-blue-50 text-blue-600 ring-blue-200",
};

// Gives the "2026-12-01" format that the date input needs
export function toInputDate(dateString) {
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

// "Arjun Sharma" becomes "AS"
export function getInitials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// "2026-12-01T10:00:00.000Z" becomes "01 Dec 2026"
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
