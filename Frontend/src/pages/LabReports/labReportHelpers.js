export const STATUSES = ["Pending Review", "Reviewed"];

export const STATUS_STYLES = {
  "Pending Review": "bg-amber-50 text-amber-600 ring-amber-200",
  Reviewed: "bg-emerald-50 text-emerald-600 ring-emerald-200",
};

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
