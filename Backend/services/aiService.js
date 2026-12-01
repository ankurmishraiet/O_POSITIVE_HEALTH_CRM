// AI ko batata hai ki uska role kya hai aur jawab kis format mein dena hai
const instructions = `You are a clinical decision-support assistant for doctors.
Reply with ONLY a JSON object, no extra text, in this format:
{
  "urgency": "routine" or "soon" or "urgent" or "emergency",
  "urgencyReason": "short sentence",
  "redFlags": ["..."],
  "differentials": [
    { "condition": "name", "likelihood": "high" or "moderate" or "low", "reasoning": "short sentence" }
  ],
  "suggestedTests": ["..."],
  "nextSteps": ["..."],
  "disclaimer": "This is decision support only, not a diagnosis."
}
List at most 5 conditions, most likely first.`;

// Form ka data AI ke liye plain text mein badlo
function makePatientText(patient) {
  const vitals = patient.vitals || {};

  return `
Age: ${patient.age}
Sex: ${patient.sex}
Duration: ${patient.duration || "not given"}
Symptoms: ${patient.symptoms.join(", ")}
Temperature: ${vitals.temp || "not given"}
Heart rate: ${vitals.heartRate || "not given"}
Blood pressure: ${vitals.bp || "not given"}
SpO2: ${vitals.spo2 || "not given"}
Medical history: ${patient.history || "none"}
Medications: ${patient.medications || "none"}
Allergies: ${patient.allergies || "none"}
Clinician notes: ${patient.notes || "none"}
`;
}

// Pehle model busy ho to agla try hoga. Naam .env se aate hain.
function getModelList() {
  const list = process.env.GEMINI_MODELS || process.env.GEMINI_MODEL || "gemini-3.8-flash";
  return list.split(",").map((m) => m.trim());
}

// Thodi der ruko
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Ek model ko ek baar call karo
async function callGemini(model, patient) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instructions }] },
      contents: [{ role: "user", parts: [{ text: makePatientText(patient) }] }],
      generationConfig: {
        responseMimeType: "application/json",
        maxOutputTokens: 4000,
      },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error("Gemini error " + response.status + ": " + (data.error?.message || "unknown"));
    error.status = response.status;
    throw error;
  }

  const candidate = data.candidates && data.candidates[0];
  if (!candidate || !candidate.content || !candidate.content.parts) {
    const reason = candidate?.finishReason || data.promptFeedback?.blockReason || "unknown";
    throw new Error("Gemini returned no answer. Reason: " + reason);
  }

  const text = candidate.content.parts[0].text;

  try {
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  } catch (e) {
    throw new Error("AI answer was not valid JSON: " + text.slice(0, 300));
  }
}

async function getDiagnosis(patient) {
  const models = getModelList();
  let lastError;

  // Har model ko 3 baar try karo, beech mein thoda ruk kar
  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        return await callGemini(model, patient);
      } catch (error) {
        lastError = error;
        console.log("Model " + model + ", try " + attempt + " failed: " + error.message);

        // Sirf busy (503) ya limit (429) par dobara try karo. Baaki errors turant bahar.
        const retryable = error.status === 503 || error.status === 429;
        if (!retryable) throw error;

        await wait(attempt * 2000); // 2 sec, 4 sec, 6 sec
      }
    }
  }

  throw lastError;
}

module.exports = { getDiagnosis };