import { formatCurrency } from "../Leads/leadHelpers";

export const TARGET_FIELDS = [
  { key: "conversions", label: "Conversions", placeholder: "20", format: (value) => value },
  { key: "followUps", label: "Follow-ups completed", placeholder: "100", format: (value) => value },
  { key: "revenue", label: "Revenue from conversions (₹)", placeholder: "500000", format: formatCurrency },
];

export const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export const monthLabel = (month) => {
  const [year, monthNo] = month.split("-").map(Number);
  return new Date(year, monthNo - 1).toLocaleString("en-IN", { month: "long", year: "numeric" });
};

export const roleLabel = (role = "") => role.replace(/_/g, " ");

export const progressColor = (value) => {
  if (value >= 100) return "bg-emerald-500";
  if (value >= 60) return "bg-blue-500";
  if (value >= 30) return "bg-amber-500";
  return "bg-red-500";
};
