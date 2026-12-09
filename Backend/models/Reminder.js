const mongoose = require("mongoose");

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model, default: null });

const reminderSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["Appointment", "Follow-up", "Custom"], default: "Custom" },
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: [100, "Title is too long"] },
    message: { type: String, default: "", trim: true, maxlength: [500, "Message is too long"] },
    remindAt: { type: Date, required: [true, "Reminder time is required"] },
    contactName: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true, match: [/^$|^\d{10}$/, "Phone number must be 10 digits"] },
    sendWhatsApp: { type: Boolean, default: false },
    status: { type: String, enum: ["Pending", "Done", "Cancelled"], default: "Pending" },
    notifiedAt: { type: Date, default: null },
    whatsappStatus: { type: String, enum: ["Not Sent", "Sent", "Failed"], default: "Not Sent" },
    whatsappError: { type: String, default: "" },
    lead: ref("Lead"),
    patient: ref("Patient"),
    appointment: ref("Appointment"),
    followUp: ref("FollowUp"),
    createdBy: ref("User"),
  },
  { timestamps: true }
);

reminderSchema.index({ status: 1, remindAt: 1 });
// One automatic reminder per appointment and per follow-up
reminderSchema.index({ appointment: 1 }, { unique: true, partialFilterExpression: { appointment: { $type: "objectId" } } });
reminderSchema.index({ followUp: 1 }, { unique: true, partialFilterExpression: { followUp: { $type: "objectId" } } });

module.exports = mongoose.model("Reminder", reminderSchema);
