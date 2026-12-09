import { formatCurrency, formatDate, toInputDate } from "../Leads/leadHelpers";

// Keep the same as ESTIMATE_STATUSES in Backend/config/leadOptions.js
export const ESTIMATE_STATUSES = ["Draft", "Sent", "Accepted", "Rejected"];

export const ESTIMATE_STYLES = {
  Draft: "bg-slate-100 text-slate-600 ring-slate-200",
  Sent: "bg-blue-50 text-blue-600 ring-blue-200",
  Accepted: "bg-emerald-50 text-emerald-600 ring-emerald-200",
  Rejected: "bg-red-50 text-red-600 ring-red-200",
};

export const COMMON_ITEMS = [
  "Consultation fee",
  "Surgeon fee",
  "OT charges",
  "Anaesthesia",
  "Room charges",
  "Medicines and consumables",
  "Tests and diagnostics",
  "Implant",
];

export const VALID_DAYS = 15;

export const HOSPITAL_NAME = import.meta.env.VITE_HOSPITAL_NAME || "MediCore AI";

export const isLocked = (estimate) => ["Accepted", "Rejected"].includes(estimate.status);

export const isExpired = (estimate) => !isLocked(estimate) && toInputDate(estimate.validUntil) < toInputDate();

export const estimateMessage = (estimate) =>
  [
    `Hello ${estimate.lead?.name || ""},`,
    `Here is your treatment estimate from ${HOSPITAL_NAME}.`,
    "",
    `Estimate: ${estimate.estimateNo}`,
    `Treatment: ${estimate.treatment}`,
    ...estimate.items.map((item) => `- ${item.description}: ${formatCurrency(item.amount)}`),
    ...(estimate.discount ? [`Discount: -${formatCurrency(estimate.discount)}`] : []),
    `Total: ${formatCurrency(estimate.total)}`,
    `Valid until: ${formatDate(estimate.validUntil)}`,
    "",
    "Please reply if you have any questions.",
  ].join("\n");

const escapeHtml = (text = "") =>
  String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

// Opens a clean printable page. "Save as PDF" in the print dialog gives the PDF.
export function printEstimate(estimate) {
  const rows = estimate.items
    .map((item, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(item.description)}</td><td class="r">${formatCurrency(item.amount)}</td></tr>`)
    .join("");

  const html = `<!DOCTYPE html><html><head><title>${escapeHtml(estimate.estimateNo)}</title>
<style>
body{font-family:Arial,sans-serif;color:#0f172a;margin:40px}
h1{margin:0;color:#2563eb}.muted{color:#64748b;font-size:13px}
.head{display:flex;justify-content:space-between;border-bottom:2px solid #2563eb;padding-bottom:16px;margin-bottom:24px}
table{width:100%;border-collapse:collapse;margin-top:16px}th,td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:14px}
th{background:#f1f5f9}.r{text-align:right}.total td{font-weight:bold;font-size:16px;border-top:2px solid #0f172a}
.note{margin-top:24px;font-size:13px;color:#475569}
</style></head><body>
<div class="head"><div><h1>${escapeHtml(HOSPITAL_NAME)}</h1><p class="muted">Treatment Estimate</p></div>
<div class="r"><b>${escapeHtml(estimate.estimateNo)}</b><p class="muted">Date: ${formatDate(estimate.createdAt)}<br/>Valid until: ${formatDate(estimate.validUntil)}</p></div></div>
<p><b>Patient:</b> ${escapeHtml(estimate.lead?.name)}<br/><b>Phone:</b> ${escapeHtml(estimate.lead?.phone)}<br/><b>Treatment:</b> ${escapeHtml(estimate.treatment)}</p>
<table><thead><tr><th>#</th><th>Description</th><th class="r">Amount</th></tr></thead><tbody>${rows}
<tr><td></td><td class="r">Subtotal</td><td class="r">${formatCurrency(estimate.subtotal)}</td></tr>
${estimate.discount ? `<tr><td></td><td class="r">Discount</td><td class="r">- ${formatCurrency(estimate.discount)}</td></tr>` : ""}
<tr class="total"><td></td><td class="r">Total</td><td class="r">${formatCurrency(estimate.total)}</td></tr></tbody></table>
${estimate.notes ? `<p class="note"><b>Notes:</b> ${escapeHtml(estimate.notes)}</p>` : ""}
<p class="note">This is an estimate. Final charges may change based on the treatment given.</p>
</body></html>`;

  const win = window.open("", "_blank");
  if (!win) throw new Error("Allow pop-ups for this site to print the estimate");
  win.document.write(html);
  win.document.close();
  win.focus();
  win.print();
}
