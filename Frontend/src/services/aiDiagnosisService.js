import { request } from "./api"; // change "./api" to the file name where your request() function lives

export const aiDiagnosisService = {
  // Send the patient form to the backend and get the AI result back
  analyze(patient, signal) {
    return request("/ai-diagnosis/analyze", {
      method: "POST",
      body: JSON.stringify(patient),
      signal: signal, // lets the page cancel the request
    });
  },
};