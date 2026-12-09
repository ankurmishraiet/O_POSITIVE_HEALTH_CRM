const Reminder = require("../models/Reminder");
const Lead = require("../models/Lead");
const asyncHandler = require("../utils/asyncHandler");
const { dayRange } = require("../utils/dateHelpers");
const { isWhatsAppEnabled } = require("../services/whatsappService");
const { runReminders, deliverWhatsApp } = require("../utils/reminderScheduler");

const EDITABLE_FIELDS = ["title", "message", "remindAt", "contactName", "phone", "sendWhatsApp"];
const VIEWS = ["today", "upcoming", "overdue", "done"];

const fail = (res, code, message) => {
  res.status(code);
  throw new Error(message);
};

const pickFields = (body) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));

const viewFilter = (view) => {
  const { start, end } = dayRange();
  const filters = {
    today: { status: "Pending", remindAt: { $gte: start, $lt: end } },
    upcoming: { status: "Pending", remindAt: { $gte: end } },
    overdue: { status: "Pending", remindAt: { $lt: start } },
    done: { status: { $in: ["Done", "Cancelled"] } },
  };
  return filters[view] || {};
};

const findOr404 = async (res, id) => {
  const reminder = await Reminder.findById(id);
  if (!reminder) fail(res, 404, "Reminder not found");
  return reminder;
};

// GET /api/reminders?view=today|upcoming|overdue|done&type=
const getReminders = asyncHandler(async (req, res) => {
  const filter = viewFilter(req.query.view);
  if (req.query.type) filter.type = req.query.type;

  const sort = req.query.view === "done" ? { updatedAt: -1 } : { remindAt: 1 };
  res.json(await Reminder.find(filter).populate("lead", "name").sort(sort));
});

// GET /api/reminders/stats   also tells the page if the WhatsApp API is set up
const getReminderStats = asyncHandler(async (req, res) => {
  const counts = await Promise.all(VIEWS.map((view) => Reminder.countDocuments(viewFilter(view))));
  res.json({ ...Object.fromEntries(VIEWS.map((view, i) => [view, counts[i]])), whatsappEnabled: isWhatsAppEnabled() });
});

// POST /api/reminders   with a lead, its name and phone are used when not sent
const createReminder = asyncHandler(async (req, res) => {
  const data = pickFields(req.body);

  if (req.body.lead) {
    const lead = await Lead.findById(req.body.lead).select("name phone");
    if (!lead) fail(res, 404, "Lead not found");
    data.lead = lead._id;
    data.contactName ||= lead.name;
    data.phone ||= lead.phone;
  }
  if (data.sendWhatsApp && !data.phone) fail(res, 400, "Add a phone number to send it on WhatsApp");

  const reminder = await Reminder.create({ ...data, type: "Custom", createdBy: req.user._id });
  res.status(201).json(reminder);
});

// PUT /api/reminders/:id   a new time means it will be sent again
const updateReminder = asyncHandler(async (req, res) => {
  const reminder = await findOr404(res, req.params.id);
  const data = pickFields(req.body);

  if (data.remindAt && new Date(data.remindAt).getTime() !== reminder.remindAt.getTime()) {
    Object.assign(data, { notifiedAt: null, whatsappStatus: "Not Sent", whatsappError: "", status: "Pending" });
  }

  reminder.set(data);
  if (reminder.sendWhatsApp && !reminder.phone) fail(res, 400, "Add a phone number to send it on WhatsApp");

  await reminder.save();
  res.json(reminder);
});

// PATCH /api/reminders/:id/done
const markReminderDone = asyncHandler(async (req, res) => {
  const reminder = await findOr404(res, req.params.id);
  reminder.status = "Done";
  await reminder.save();
  res.json(reminder);
});

// POST /api/reminders/:id/whatsapp   sends right now through the WhatsApp API
const sendReminderWhatsApp = asyncHandler(async (req, res) => {
  const reminder = await findOr404(res, req.params.id);

  if (!isWhatsAppEnabled()) fail(res, 400, "WhatsApp API is not set up. Use the WhatsApp button instead.");
  if (!reminder.phone) fail(res, 400, "This reminder has no phone number");

  const sent = await deliverWhatsApp(reminder);
  await reminder.save();
  if (!sent) fail(res, 502, reminder.whatsappError);

  res.json(reminder);
});

// POST /api/reminders/run   runs the automatic check now instead of waiting
const runReminderCheck = asyncHandler(async (req, res) => {
  await runReminders();
  res.json({ message: "Reminders checked" });
});

// DELETE /api/reminders/:id
const deleteReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findByIdAndDelete(req.params.id);
  if (!reminder) fail(res, 404, "Reminder not found");
  res.json({ message: "Reminder deleted" });
});

module.exports = {
  getReminders,
  getReminderStats,
  createReminder,
  updateReminder,
  markReminderDone,
  sendReminderWhatsApp,
  runReminderCheck,
  deleteReminder,
};
