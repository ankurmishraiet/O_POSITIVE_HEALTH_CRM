const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Patient = require("../models/Patient"); // change the path/name if yours is different

// Patient fields used below: name, phone, email.
// If your model uses other names (fullName, mobile...), change them in PATIENT_FIELDS and toChat().
const PATIENT_FIELDS = "name phone email";

// Turn a conversation + its patient into the shape the frontend already expects
function toChat(conversation, patient) {
  return {
    id: conversation._id,
    userId: patient._id, // the frontend calls it userId, here it is the patient id
    name: patient.name,
    email: patient.email || "",
    phone: patient.phone || "",
    role: "Patient",
    unread: 0, // patients cannot reply inside the app yet
    lastMessage: conversation.lastMessage,
    lastMessageMine: conversation.lastMessageBy === "staff",
    lastMessageAt: conversation.lastMessageAt,
  };
}

// GET /api/messages/conversations
async function getConversations(req, res) {
  try {
    const conversations = await Conversation.find()
      .populate("patient", PATIENT_FIELDS)
      .sort({ lastMessageAt: -1 });

    const list = conversations
      .filter((c) => c.patient) // skip if the patient record was deleted
      .map((c) => toChat(c, c.patient));

    res.json({ conversations: list });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Could not load conversations." });
  }
}

// GET /api/messages/contacts?search=aar   (searches patients)
async function getContacts(req, res) {
  try {
    const search = (req.query.search || "").trim();
    // Escape special characters so the search text is treated as plain text
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const patients = await Patient.find({ name: { $regex: safe, $options: "i" } })
      .select(PATIENT_FIELDS)
      .limit(10);

    res.json({ contacts: patients });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Could not search patients." });
  }
}

// POST /api/messages/conversations   body: { userId }  (userId = patient id)
async function startConversation(req, res) {
  try {
    const patientId = req.body.userId;

    if (!mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({ message: "A valid patient is required." });
    }

    const patient = await Patient.findById(patientId).select(PATIENT_FIELDS);
    if (!patient) return res.status(404).json({ message: "Patient not found." });

    // Reuse the conversation if this patient already has one
    let conversation = await Conversation.findOne({ patient: patient._id });
    if (!conversation) {
      conversation = await Conversation.create({ patient: patient._id });
    }

    res.status(201).json({ conversation: toChat(conversation, patient) });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Could not start the conversation." });
  }
}

// GET /api/messages/conversations/:id
async function getMessages(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found." });

    const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 });

    res.json({
      messages: messages.map((m) => ({
        id: m._id,
        text: m.text,
        mine: m.sender === "staff",
        readAt: m.readAt,
        createdAt: m.createdAt,
      })),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Could not load messages." });
  }
}

// POST /api/messages/conversations/:id   body: { text }
async function sendMessage(req, res) {
  try {
    const text = (req.body.text || "").trim();

    if (!text) return res.status(400).json({ message: "Message cannot be empty." });
    if (text.length > 2000) return res.status(400).json({ message: "Message is too long." });

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found." });

    const message = await Message.create({
      conversation: conversation._id,
      sender: "staff",
      sentBy: req.user._id,
      text: text,
    });

    conversation.lastMessage = text;
    conversation.lastMessageBy = "staff";
    conversation.lastMessageAt = message.createdAt;
    await conversation.save();

    res.status(201).json({
      message: {
        id: message._id,
        text: message.text,
        mine: true,
        readAt: null,
        createdAt: message.createdAt,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Could not send the message." });
  }
}

module.exports = { getConversations, getContacts, startConversation, getMessages, sendMessage };