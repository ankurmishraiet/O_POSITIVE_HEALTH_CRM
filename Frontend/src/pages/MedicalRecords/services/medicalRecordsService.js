// services/medicalRecordsService.js
// All data access for the Medical Records module lives here.
// Components never talk to the API directly, so switching from mock to real
// backend only means changing this file.

const USE_MOCK = true; // set to false once the backend is ready
const API_BASE = "/api/medical-records";
const LATENCY = 400; // simulated network delay (ms)

export const RECORD_TYPES = [
  "Lab Report",
  "Imaging",
  "Prescription",
  "Discharge Summary",
  "ECG",
  "Consultation Note",
];

export const RECORD_STATUSES = ["Reviewed", "Pending Review", "Archived"];

// ---------- mock data ----------
let records = [
  { id: "MR-1001", patientId: "P-201", patientName: "Arjun Sharma", recordType: "Lab Report", doctorName: "Dr. Rohan Mehta", date: "2026-05-20", status: "Pending Review", fileName: "cbc-report.pdf", fileSize: "420 KB", notes: "Complete blood count. Hemoglobin slightly low." },
  { id: "MR-1002", patientId: "P-202", patientName: "Neha Kapoor", recordType: "ECG", doctorName: "Dr. Rohan Mehta", date: "2026-05-19", status: "Reviewed", fileName: "ecg-neha.pdf", fileSize: "1.2 MB", notes: "Normal sinus rhythm." },
  { id: "MR-1003", patientId: "P-203", patientName: "Vikram Singh", recordType: "Lab Report", doctorName: "Dr. Rohan Mehta", date: "2026-05-18", status: "Pending Review", fileName: "lipid-profile.pdf", fileSize: "380 KB", notes: "Cholesterol levels high. Follow-up advised." },
  { id: "MR-1004", patientId: "P-204", patientName: "Pooja Verma", recordType: "Imaging", doctorName: "Dr. Anita Desai", date: "2026-05-15", status: "Reviewed", fileName: "chest-xray.jpg", fileSize: "2.8 MB", notes: "Chest X-ray clear." },
  { id: "MR-1005", patientId: "P-205", patientName: "Rakesh Patel", recordType: "Discharge Summary", doctorName: "Dr. Rohan Mehta", date: "2026-05-10", status: "Reviewed", fileName: "discharge-rakesh.pdf", fileSize: "610 KB", notes: "Discharged after 3 days. Medication adjusted." },
  { id: "MR-1006", patientId: "P-206", patientName: "Priya Nair", recordType: "Consultation Note", doctorName: "Dr. Anita Desai", date: "2026-05-08", status: "Archived", fileName: "consult-priya.pdf", fileSize: "190 KB", notes: "Routine cardiology consultation." },
  { id: "MR-1007", patientId: "P-207", patientName: "Savitri Devi", recordType: "Prescription", doctorName: "Dr. Rohan Mehta", date: "2026-05-05", status: "Reviewed", fileName: "rx-savitri.pdf", fileSize: "150 KB", notes: "Updated BP medication." },
  { id: "MR-1008", patientId: "P-208", patientName: "Mohit Bansal", recordType: "Lab Report", doctorName: "Dr. Anita Desai", date: "2026-05-02", status: "Pending Review", fileName: "hba1c.pdf", fileSize: "300 KB", notes: "HbA1c borderline." },
];

const wait = (data) =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), LATENCY));

// ---------- API ----------

/**
 * Get records, optionally filtered.
 * filters: { search, recordType, status, doctorName, dateFrom, dateTo }
 */
export async function getMedicalRecords(filters = {}) {
  if (!USE_MOCK) {
    const query = new URLSearchParams(
      Object.entries(filters).filter(([, v]) => v)
    ).toString();
    const res = await fetch(`${API_BASE}?${query}`);
    if (!res.ok) throw new Error("Could not load medical records.");
    return res.json();
  }

  const { search, recordType, status, doctorName, dateFrom, dateTo } = filters;
  const term = search?.trim().toLowerCase();

  const result = records
    .filter((r) => !term || [r.patientName, r.id, r.patientId, r.recordType].some((v) => v.toLowerCase().includes(term)))
    .filter((r) => !recordType || r.recordType === recordType)
    .filter((r) => !status || r.status === status)
    .filter((r) => !doctorName || r.doctorName === doctorName)
    .filter((r) => !dateFrom || r.date >= dateFrom)
    .filter((r) => !dateTo || r.date <= dateTo)
    .sort((a, b) => b.date.localeCompare(a.date));

  return wait(result);
}

export async function getMedicalRecordById(id) {
  if (!USE_MOCK) {
    const res = await fetch(`${API_BASE}/${id}`);
    if (!res.ok) throw new Error("Record not found.");
    return res.json();
  }
  const record = records.find((r) => r.id === id);
  if (!record) throw new Error("Record not found.");
  return wait(record);
}

/** Summary numbers for the stats cards. */
export async function getMedicalRecordStats() {
  if (!USE_MOCK) {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) throw new Error("Could not load stats.");
    return res.json();
  }
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const cutoff = sevenDaysAgo.toISOString().slice(0, 10);

  return wait({
    total: records.length,
    pendingReview: records.filter((r) => r.status === "Pending Review").length,
    recentUploads: records.filter((r) => r.date >= cutoff).length,
    archived: records.filter((r) => r.status === "Archived").length,
  });
}

/** Distinct doctor names, used by the filter dropdown. */
export async function getDoctorNames() {
  return wait([...new Set(records.map((r) => r.doctorName))].sort());
}

/**
 * Upload a new record.
 * payload: { patientName, patientId, recordType, doctorName, date, notes, file }
 */
export async function uploadMedicalRecord(payload) {
  if (!USE_MOCK) {
    const body = new FormData();
    Object.entries(payload).forEach(([k, v]) => body.append(k, v));
    const res = await fetch(API_BASE, { method: "POST", body });
    if (!res.ok) throw new Error("Upload failed. Please try again.");
    return res.json();
  }

  const { file, ...fields } = payload;
  const newRecord = {
    ...fields,
    id: `MR-${1001 + records.length + Math.floor(Math.random() * 900)}`,
    status: "Pending Review",
    fileName: file?.name ?? "document.pdf",
    fileSize: file ? `${Math.max(1, Math.round(file.size / 1024))} KB` : "—",
  };
  records = [newRecord, ...records];
  return wait(newRecord);
}

export async function deleteMedicalRecord(id) {
  if (!USE_MOCK) {
    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Could not delete the record.");
    return true;
  }
  records = records.filter((r) => r.id !== id);
  return wait(true);
}