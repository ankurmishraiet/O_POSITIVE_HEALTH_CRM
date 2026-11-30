export const RISK_STYLES = {
  High: "bg-red-50 text-red-600 ring-red-200",
  Medium: "bg-amber-50 text-amber-600 ring-amber-200",
  Low: "bg-emerald-50 text-emerald-600 ring-emerald-200",
};

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// "Arjun Sharma" becomes "AS"
export function getInitials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// "2026-11-30T10:00:00.000Z" becomes "30 Nov 2026"
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}