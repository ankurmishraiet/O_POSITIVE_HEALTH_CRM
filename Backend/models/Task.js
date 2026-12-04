// models/Task.js
// Tells MongoDB what ONE task looks like.

const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    assignedTo: { type: String, default: "" },
    priority: { type: String, default: "Medium" },  // Low, Medium or High
    status: { type: String, default: "Pending" },   // Pending, In Progress or Completed
    dueDate: { type: String, default: "" },         // written like "2026-12-03", or empty
  },
  { timestamps: true } // MongoDB adds createdAt and updatedAt for us
);

// The React page uses "id", so we send "id" and hide the extra database fields
taskSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Task", taskSchema);