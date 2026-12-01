export const STATUSES = ["Paid", "Unpaid"];

export const STATUS_STYLES = {
  Paid: "bg-emerald-50 text-emerald-600 ring-emerald-200",
  Unpaid: "bg-red-50 text-red-600 ring-red-200",
};

// 2300 becomes "₹2,300"
export function formatMoney(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

// Makes a short invoice number from the record id, like "INV-4F2A9"
export function invoiceNumber(invoice) {
  return "INV-" + invoice._id.slice(-5).toUpperCase();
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
