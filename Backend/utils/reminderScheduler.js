const Reminder = require("../models/Reminder");
const Appointment = require("../models/Appointment");
const FollowUp = require("../models/FollowUp");
const Notification = require("../models/Notification");
const { sendWhatsApp } = require("../services/whatsappService");
const { dayRange } = require("./dateHelpers");

const INTERVAL_MINUTES = Math.max(Number(process.env.REMINDER_INTERVAL_MINUTES) || 15, 1);
const HOURS_BEFORE = Number(process.env.APPOINTMENT_REMINDER_HOURS) || 24;
const HOSPITAL_NAME = process.env.HOSPITAL_NAME || "MediCore Hospital";
const BATCH_SIZE = 100;
const HOUR = 60 * 60 * 1000;

const appointmentTime = (appointment) => {
  const date = new Date(appointment.date);
  const [hours, minutes] = appointment.time.split(":");
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date;
};

const formatWhen = (date) =>
  date.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

// Duplicate key errors only mean the reminder already exists
const insertNew = async (docs) => {
  if (!docs.length) return;
  try {
    await Reminder.insertMany(docs, { ordered: false });
  } catch (error) {
    const errors = error.writeErrors || [error];
    if (errors.some((e) => (e.code ?? e.err?.code) !== 11000)) throw error;
  }
};

async function createAppointmentReminders(now) {
  const { start } = dayRange();
  const appointments = await Appointment.find({
    status: { $ne: "Cancelled" },
    date: { $gte: start, $lte: new Date(now.getTime() + (HOURS_BEFORE + 24) * HOUR) },
  }).populate("patient", "name phone");

  const done = new Set((await Reminder.find({ appointment: { $in: appointments.map((a) => a._id) } }).distinct("appointment")).map(String));

  const docs = appointments
    .filter((a) => a.patient && !done.has(String(a._id)) && appointmentTime(a) > now)
    .filter((a) => appointmentTime(a) - now <= HOURS_BEFORE * HOUR)
    .map((a) => ({
      type: "Appointment",
      title: `Appointment: ${a.patient.name}`,
      message: `Hello ${a.patient.name}, this is a reminder of your ${a.type} appointment at ${HOSPITAL_NAME} on ${formatWhen(appointmentTime(a))}.`,
      remindAt: now,
      contactName: a.patient.name,
      phone: a.patient.phone,
      sendWhatsApp: true,
      patient: a.patient._id,
      appointment: a._id,
    }));

  await insertNew(docs);
}

async function createFollowUpReminders() {
  const { start, end } = dayRange();
  const followUps = await FollowUp.find({ status: "Pending", dueDate: { $gte: start, $lt: end } }).populate("lead", "name phone");

  const done = new Set((await Reminder.find({ followUp: { $in: followUps.map((f) => f._id) } }).distinct("followUp")).map(String));

  const docs = followUps
    .filter((f) => f.lead && !done.has(String(f._id)))
    .map((f) => ({
      type: "Follow-up",
      title: `Follow-up: ${f.lead.name}`,
      message: `${f.type} ${f.lead.name} (${f.lead.phone}) today. ${f.note}`.trim(),
      remindAt: f.dueDate,
      contactName: f.lead.name,
      phone: f.lead.phone,
      lead: f.lead._id,
      followUp: f._id,
    }));

  await insertNew(docs);
}

// Shared by the scheduler and the "Send WhatsApp" button
async function deliverWhatsApp(reminder) {
  const { sent, error } = await sendWhatsApp(reminder.phone, reminder.message || reminder.title);
  reminder.whatsappStatus = sent ? "Sent" : "Failed";
  reminder.whatsappError = error;
  return sent;
}

async function fireDueReminders(now) {
  const due = await Reminder.find({ status: "Pending", notifiedAt: null, remindAt: { $lte: now } })
    .populate("appointment", "status")
    .limit(BATCH_SIZE);

  for (const reminder of due) {
    if (reminder.appointment?.status === "Cancelled") {
      reminder.status = "Cancelled";
      await reminder.save();
      continue;
    }

    await Notification.create({ title: reminder.title.slice(0, 100), message: reminder.message.slice(0, 300), link: "/reminders" });
    if (reminder.sendWhatsApp && reminder.phone) await deliverWhatsApp(reminder);

    reminder.notifiedAt = now;
    await reminder.save();
  }
}

let running = false;

async function runReminders() {
  if (running) return;
  running = true;
  const now = new Date();
  try {
    await createAppointmentReminders(now);
    await createFollowUpReminders();
    await fireDueReminders(now);
  } catch (error) {
    console.error("Reminder check failed:", error.message);
  } finally {
    running = false;
  }
}

function startReminderScheduler() {
  runReminders();
  setInterval(runReminders, INTERVAL_MINUTES * 60 * 1000);
  console.log(`Reminder check runs every ${INTERVAL_MINUTES} minutes`);
}

module.exports = { startReminderScheduler, runReminders, deliverWhatsApp };
