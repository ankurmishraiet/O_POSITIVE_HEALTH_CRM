const Lead = require("../models/Lead");
const FollowUp = require("../models/FollowUp");
const Appointment = require("../models/Appointment");
const Reminder = require("../models/Reminder");
const asyncHandler = require("../utils/asyncHandler");
const { dayRange } = require("../utils/dateHelpers");
const { withScores } = require("../utils/leadScoring");
const { isAiEnabled, askGemini, userText } = require("../services/crmAiService");

const HOSPITAL_NAME = process.env.HOSPITAL_NAME || "MediCore Hospital";
const CHANNELS = ["Call", "WhatsApp", "Visit", "Email"];
const MAX_HISTORY = 8;
const MAX_MESSAGE_LENGTH = 1000;

// ===== Follow-up suggestion =====

// Used when Gemini is not set up or fails, so the button always gives an answer
const RULES = {
  New: { daysFromNow: 0, channel: "Call", points: ["Introduce yourself and the hospital", "Ask about the problem and how long it has been there", "Offer a consultation slot"] },
  Contacted: { daysFromNow: 2, channel: "WhatsApp", points: ["Share treatment details and package cost", "Answer doubts about the procedure", "Ask for a good time to visit"] },
  Interested: { daysFromNow: 1, channel: "Call", points: ["Book the consultation or OPD visit", "Explain insurance and EMI options", "Share the documents to bring"] },
  Converted: { daysFromNow: 7, channel: "Call", points: ["Ask how the patient is feeling", "Remind about the next visit", "Ask for feedback or a referral"] },
  "Not Interested": { daysFromNow: 30, channel: "WhatsApp", points: ["Check if their need has changed", "Share any new offer or health camp"] },
  Lost: { daysFromNow: 30, channel: "WhatsApp", points: ["Check if their need has changed", "Share any new offer or health camp"] },
};

const ruleSuggestion = (lead, missed) => {
  const rule = RULES[lead.status];
  return {
    source: "rules",
    daysFromNow: missed ? 0 : rule.daysFromNow,
    channel: rule.channel,
    reason: missed ? "A follow-up was missed, so contact them today." : `Usual next step for a ${lead.status} lead.`,
    points: rule.points,
    message: `Hello ${lead.name}, this is ${HOSPITAL_NAME}. ${lead.treatment ? `Regarding your ${lead.treatment} enquiry, ` : ""}we would be happy to help. Please let us know a good time to talk.`,
  };
};

const SUGGESTION_PROMPT = `You help hospital counsellors follow up with patient leads.
Reply with ONLY a JSON object:
{
  "daysFromNow": number from 0 to 30,
  "channel": "Call" or "WhatsApp" or "Visit" or "Email",
  "reason": "one short sentence",
  "points": ["3 short talking points"],
  "message": "polite WhatsApp message to the patient, under 300 characters, signed by ${HOSPITAL_NAME}"
}
Do not give medical advice or promise results.`;

const describeLead = (lead, followUps) => `
Name: ${lead.name}
Treatment: ${lead.treatment || "not known"}
Source: ${lead.source}
Status: ${lead.status}
Stage: ${lead.stage}
AI score: ${lead.scoreLabel} (${lead.score})
Expected revenue: ${lead.expectedRevenue}
Notes: ${lead.notes || "none"}
Last follow-ups:
${followUps.map((f) => `- ${f.dueDate.toDateString()} ${f.type} ${f.status}: ${f.outcome || f.note || "no note"}`).join("\n") || "none"}`;

const isValidSuggestion = (s) =>
  Number.isInteger(s?.daysFromNow) && CHANNELS.includes(s.channel) && Array.isArray(s.points) && typeof s.message === "string";

// GET /api/crm-ai/leads/:id/suggestion
const getLeadSuggestion = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id).lean();
  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }

  const [[scored], followUps] = await Promise.all([
    withScores([lead]),
    FollowUp.find({ lead: lead._id }).sort({ dueDate: -1 }).limit(5).lean(),
  ]);
  const missed = followUps.some((f) => f.status === "Pending" && f.dueDate < dayRange().start);

  if (isAiEnabled()) {
    try {
      const answer = await askGemini(SUGGESTION_PROMPT, userText(describeLead(scored, followUps)), { json: true });
      if (isValidSuggestion(answer)) {
        return res.json({ ...answer, daysFromNow: Math.min(Math.max(answer.daysFromNow, 0), 30), source: "ai" });
      }
    } catch (error) {
      console.error("AI suggestion failed:", error.message);
    }
  }

  res.json(ruleSuggestion(scored, missed));
});

// ===== Assistant chat =====

// Today's numbers that the assistant answers from
async function buildSnapshot() {
  const { start, end } = dayRange();

  const [appointments, openLeads, dueFollowUps, missedFollowUps, remindersToday] = await Promise.all([
    Appointment.find({ date: { $gte: start, $lt: end }, status: { $ne: "Cancelled" } }).populate("patient", "name").sort({ time: 1 }).lean(),
    Lead.find({ status: { $in: ["New", "Contacted", "Interested"] } }).lean(),
    FollowUp.find({ status: "Pending", dueDate: { $gte: start, $lt: end } }).populate("lead", "name").lean(),
    FollowUp.find({ status: "Pending", dueDate: { $lt: start } }).populate("lead", "name").lean(),
    Reminder.countDocuments({ status: "Pending", remindAt: { $gte: start, $lt: end } }),
  ]);

  const hotLeads = (await withScores(openLeads)).filter((l) => l.scoreLabel === "Hot").sort((a, b) => b.score - a.score);
  const names = (list) => list.map((f) => f.lead?.name).filter(Boolean);

  return {
    appointments: appointments.map((a) => `${a.time} ${a.patient?.name || "Unknown"} (${a.type}, ${a.status})`),
    openLeads: openLeads.length,
    newLeads: openLeads.filter((l) => l.status === "New").length,
    hotLeads: hotLeads.slice(0, 5).map((l) => `${l.name}${l.treatment ? ` - ${l.treatment}` : ""} (score ${l.score})`),
    dueFollowUps: names(dueFollowUps),
    missedFollowUps: names(missedFollowUps),
    remindersToday,
  };
}

const list = (items, empty) => (items.length ? items.join(", ") : empty);

const snapshotText = (s) => `Today's data:
Appointments (${s.appointments.length}): ${list(s.appointments, "none")}
Open leads: ${s.openLeads} (${s.newLeads} new)
Hot leads: ${list(s.hotLeads, "none")}
Follow-ups due today (${s.dueFollowUps.length}): ${list(s.dueFollowUps, "none")}
Missed follow-ups (${s.missedFollowUps.length}): ${list(s.missedFollowUps, "none")}
Pending reminders today: ${s.remindersToday}`;

// Keyword answers for when Gemini is not set up
const ruleReply = (message, s) => {
  const text = message.toLowerCase();
  if (text.includes("hot") || text.includes("lead")) return `Hot leads to call first: ${list(s.hotLeads, "no hot leads right now")}.`;
  if (text.includes("miss")) return `Missed follow-ups: ${list(s.missedFollowUps, "none, great work")}.`;
  if (text.includes("follow")) return `Follow-ups due today: ${list(s.dueFollowUps, "none")}.`;
  if (text.includes("appoint")) return `Today's appointments: ${list(s.appointments, "none")}.`;
  return snapshotText(s);
};

const CHAT_PROMPT = `You are the assistant inside the ${HOSPITAL_NAME} CRM.
Answer the staff member's question using only the data below. Keep answers short and practical.
If the data does not have the answer, say so. Do not diagnose or give medical advice.`;

// POST /api/crm-ai/chat   { message, history: [{ from: "user" | "bot", text }] }
const chat = asyncHandler(async (req, res) => {
  const message = String(req.body.message || "").trim().slice(0, MAX_MESSAGE_LENGTH);
  if (!message) {
    res.status(400);
    throw new Error("Type a message");
  }

  const snapshot = await buildSnapshot();

  if (isAiEnabled()) {
    try {
      const history = (Array.isArray(req.body.history) ? req.body.history : []).slice(-MAX_HISTORY).map((m) => ({
        role: m.from === "user" ? "user" : "model",
        parts: [{ text: String(m.text).slice(0, MAX_MESSAGE_LENGTH) }],
      }));
      // Gemini needs the conversation to start with a user turn
      while (history[0]?.role === "model") history.shift();

      const reply = await askGemini(`${CHAT_PROMPT}\n\n${snapshotText(snapshot)}`, [...history, ...userText(message)]);
      return res.json({ reply, source: "ai" });
    } catch (error) {
      console.error("AI chat failed:", error.message);
    }
  }

  res.json({ reply: ruleReply(message, snapshot), source: "rules" });
});

module.exports = { getLeadSuggestion, chat };
