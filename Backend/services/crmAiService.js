// Gemini helper for CRM features. Uses the same GEMINI_* settings as the AI Diagnosis module.
const RETRY_STATUS = [429, 503];
const MAX_TRIES = 2;

const isAiEnabled = () => Boolean(process.env.GEMINI_API_KEY);

const getModels = () =>
  (process.env.GEMINI_MODELS || process.env.GEMINI_MODEL || "gemini-3.8-flash").split(",").map((m) => m.trim());

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function callModel(model, instructions, contents, json) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instructions }] },
      contents,
      generationConfig: { maxOutputTokens: 1500, ...(json && { responseMimeType: "application/json" }) },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const error = new Error(`Gemini error ${response.status}: ${data.error?.message || "unknown"}`);
    error.status = response.status;
    throw error;
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned no answer");

  return json ? JSON.parse(text.replace(/```json|```/g, "").trim()) : text.trim();
}

// contents: [{ role: "user" | "model", parts: [{ text }] }]
async function askGemini(instructions, contents, { json = false } = {}) {
  let lastError;

  for (const model of getModels()) {
    for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
      try {
        return await callModel(model, instructions, contents, json);
      } catch (error) {
        lastError = error;
        if (!RETRY_STATUS.includes(error.status)) break;
        await wait(attempt * 1500);
      }
    }
  }

  throw lastError;
}

const userText = (text) => [{ role: "user", parts: [{ text }] }];

module.exports = { isAiEnabled, askGemini, userText };
