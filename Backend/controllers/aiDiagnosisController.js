const { getDiagnosis } = require("../services/aiService");

// Patient ka data lo, check karo, AI se analysis karwao
async function analyzePatient(req, res) {
  const { age, sex, symptoms } = req.body;

  // 1. Zaroori fields check karo (age 0 bhi valid hai)
  if (age === undefined || age === null || !sex || !symptoms || symptoms.length === 0) {
    return res.status(400).json({ message: "Age, sex and at least one symptom are required." });
  }

  // 2. AI se poochho aur jawab wapas bhejo
  try {
    const result = await getDiagnosis(req.body);
    res.json({ result: result });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "AI analysis failed. Please try again." });
  }
}

module.exports = { analyzePatient };