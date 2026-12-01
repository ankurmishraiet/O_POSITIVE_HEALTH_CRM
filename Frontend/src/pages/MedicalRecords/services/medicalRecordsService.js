// services/medicalRecordsService.js
// All talking to the backend for Medical Records happens here.
// We use the shared request() function, so the login token is added for us.
// request("/medical-records") really calls: API_URL + "/medical-records"

// This file lives in src/services/, right next to api.js, so the path is "./api".
// (If you put this file somewhere else, change this path.)
import { request } from "../../../services/api";

const BASE = "/medical-records";

// These lists are used by the filter dropdown and the upload form
export const RECORD_TYPES = [
  "Lab Report",
  "Imaging",
  "Prescription",
  "Discharge Summary",
  "ECG",
  "Consultation Note",
];

export const RECORD_STATUSES = ["Reviewed", "Pending Review", "Archived"];

// Makes every record look the way the page expects,
// even if the backend uses slightly different field names.
function fixRecord(record) {
  const patient = record.patient || {}; // some backends put the patient inside an object

  return {
    ...record,
    id: record.id || record._id,
    patientName:
      record.patientName || record.patient_name || patient.name || patient.fullName || record.name,
    patientId:
      record.patientId || record.patient_id || patient.patientId || patient.id,
  };
}

// 1. Get all records. "filters" is an object like { search: "arjun", status: "Reviewed" }
export async function getMedicalRecords(filters = {}) {
  const params = new URLSearchParams();

  // add only the filters that have a value
  Object.keys(filters).forEach((key) => {
    if (filters[key]) params.append(key, filters[key]);
  });

  const data = await request(`${BASE}?${params.toString()}`);

  // The answer is normally a list. Some backends send { data: [...] } or { records: [...] }.
  const list = Array.isArray(data) ? data : data.data || data.records || [];

  console.log("RECORDS FROM BACKEND:", list); // temporary, remove after testing
  return list.map(fixRecord);
}

// 2. Get one record
export async function getMedicalRecordById(id) {
  const record = await request(`${BASE}/${id}`);
  return fixRecord(record);
}

// 3. Numbers for the 4 cards
export function getMedicalRecordStats() {
  return request(`${BASE}/stats`);
}

// 4. Doctor names for the filter dropdown
export function getDoctorNames() {
  return request(`${BASE}/doctors`);
}

// 5. Save a new record. "data" has the form values and the file.
export function uploadMedicalRecord(data) {
  // A file cannot be sent as normal JSON, so we use FormData
  const formData = new FormData();
  formData.append("patientName", data.patientName);
  formData.append("patientId", data.patientId);
  formData.append("recordType", data.recordType);
  formData.append("doctorName", data.doctorName);
  formData.append("date", data.date);
  formData.append("notes", data.notes || "");
  formData.append("file", data.file); // the backend looks for the name "file"

  return request(BASE, { method: "POST", body: formData });
}

// 6. Delete a record
export function deleteMedicalRecord(id) {
  return request(`${BASE}/${id}`, { method: "DELETE" });
}

// 7. Download the file.
// The backend gives us a private link from Cloudinary, then we open it.
export async function downloadMedicalRecordFile(id) {
  const data = await request(`${BASE}/${id}/download`);
  window.open(data.url, "_blank");
}