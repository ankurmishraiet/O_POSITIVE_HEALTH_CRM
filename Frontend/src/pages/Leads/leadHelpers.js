// Keep these lists the same as Backend/config/leadOptions.js
export const STATUSES = ["New", "Contacted", "Interested", "Not Interested", "Converted", "Lost"];
export const SOURCES = ["Facebook", "Instagram", "Google", "Website", "Referral", "Walk-in", "Other"];
export const STAGES = ["Lead", "OPD", "IPD", "Treatment Completed"];
export const GENDERS = ["Male", "Female", "Other"];
export const ASSIGN_METHODS = ["Manual", "Automatic", "Round Robin"];
export const FOLLOW_UP_TYPES = ["Call", "WhatsApp", "Visit", "Email"];

export const STATUS_STYLES = {
  New: "bg-blue-50 text-blue-600 ring-blue-200",
  Contacted: "bg-indigo-50 text-indigo-600 ring-indigo-200",
  Interested: "bg-amber-50 text-amber-600 ring-amber-200",
  "Not Interested": "bg-slate-100 text-slate-600 ring-slate-200",
  Converted: "bg-emerald-50 text-emerald-600 ring-emerald-200",
  Lost: "bg-red-50 text-red-600 ring-red-200",
};

export const STAGE_STYLES = {
  Lead: "border-blue-400",
  OPD: "border-amber-400",
  IPD: "border-indigo-400",
  "Treatment Completed": "border-emerald-400",
};

export const SCORE_STYLES = {
  Hot: "bg-red-50 text-red-600 ring-red-200",
  Warm: "bg-amber-50 text-amber-600 ring-amber-200",
  Cold: "bg-sky-50 text-sky-600 ring-sky-200",
};
export const SCORE_LABELS = Object.keys(SCORE_STYLES);

export const INPUT_STYLE =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const COUNTRY_CODE = import.meta.env.VITE_WHATSAPP_COUNTRY_CODE || "91";

// Opens WhatsApp (app or web) with the number and message already filled in
export const whatsappLink = (phone, message = "") =>
  `https://wa.me/${COUNTRY_CODE}${phone}?text=${encodeURIComponent(message)}`;

export function getInitials(name = "") {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export const isMissed = (followUp) =>
  followUp.status === "Pending" && new Date(followUp.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

export function formatCurrency(amount = 0) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}


// "2026-12-07T10:30" style value for <input type="datetime-local">
export const toInputDateTime = (value = new Date()) => {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

// "2026-12-07" style value for <input type="date">
export const toInputDate = (value = new Date()) => toInputDateTime(value).slice(0, 10);

export function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
}

// ===== CSV / Excel import and CSV export =====

const CSV_COLUMNS = [
  { key: "name", label: "Name" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "age", label: "Age" },
  { key: "gender", label: "Gender" },
  { key: "city", label: "City" },
  { key: "treatment", label: "Treatment" },
  { key: "source", label: "Source" },
  { key: "expectedRevenue", label: "Expected Revenue" },
  { key: "notes", label: "Notes" },
];

const EXPORT_COLUMNS = [
  ...CSV_COLUMNS,
  { key: "status", label: "Status" },
  { key: "scoreLabel", label: "AI Score", value: (lead) => (lead.scoreLabel ? `${lead.scoreLabel} (${lead.score})` : "") },
  { key: "stage", label: "Stage" },
  { key: "assignedTo", label: "Assigned To", value: (lead) => lead.assignedTo?.name || "" },
  { key: "createdAt", label: "Created On", value: (lead) => formatDate(lead.createdAt) },
];

const escapeCell = (value) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const toCsv = (columns, rows) =>
  [
    columns.map((c) => c.label).join(","),
    ...rows.map((row) => columns.map((c) => escapeCell(c.value ? c.value(row) : row[c.key])).join(",")),
  ].join("\n");

export function downloadCsv(fileName, content) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: fileName });
  link.click();
  URL.revokeObjectURL(url);
}

export const exportLeadsCsv = (leads) => downloadCsv(`leads-${toInputDate()}.csv`, toCsv(EXPORT_COLUMNS, leads));

export const downloadSampleCsv = () =>
  downloadCsv(
    "leads-sample.csv",
    toCsv(CSV_COLUMNS, [
      { name: "Aman Gupta", phone: "9876543210", email: "aman@example.com", age: 34, gender: "Male", city: "Lucknow", treatment: "Knee Replacement", source: "Facebook", expectedRevenue: 150000, notes: "" },
    ])
  );

// Splits CSV text into rows, keeping commas that are inside quotes
function splitCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      rows.push([...row, cell]);
      row = [];
      cell = "";
    } else if (ch !== "\r") cell += ch;
  }

  rows.push([...row, cell]);
  return rows;
}

// Removes spaces, +91 and a leading 0 so "+91 98765-43210" becomes "9876543210"
function normalizePhone(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

// Header can use labels ("Expected Revenue") or keys ("expectedRevenue"), any case
function rowsToLeads(rows) {
  const [header = [], ...data] = rows.filter((row) => row.some((cell) => cell.trim()));
  const keys = header.map((title) => {
    const clean = title.trim().toLowerCase();
    return CSV_COLUMNS.find((c) => c.label.toLowerCase() === clean || c.key.toLowerCase() === clean)?.key;
  });

  if (!keys.includes("name") || !keys.includes("phone")) {
    throw new Error("The file must have Name and Phone columns");
  }

  // "facebook" in the file still matches "Facebook"
  const matchOption = (options, value) => options.find((o) => o.toLowerCase() === value.toLowerCase()) || value;

  return data.map((cells) => {
    const lead = {};
    keys.forEach((key, i) => {
      const value = cells[i]?.trim();
      if (!key || !value) return;
      if (key === "phone") lead.phone = normalizePhone(value);
      else if (key === "source") lead.source = matchOption(SOURCES, value);
      else if (key === "gender") lead.gender = matchOption(GENDERS, value);
      else lead[key] = value;
    });
    return lead;
  });
}

export const parseLeadsCsv = (text) => rowsToLeads(splitCsv(text.replace(/^\uFEFF/, "")));

// Excel files are read with read-excel-file, loaded only when an .xlsx is chosen
export async function readLeadsFile(file) {
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import("read-excel-file/browser");
    const rows = await readSheet(file);
    return rowsToLeads(rows.map((row) => row.map((cell) => (cell instanceof Date ? toInputDate(cell) : String(cell ?? "")))));
  }
  if (/\.csv$/i.test(file.name)) return parseLeadsCsv(await file.text());

  throw new Error("Choose a .csv or .xlsx file");
}
