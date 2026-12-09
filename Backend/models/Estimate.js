const mongoose = require("mongoose");
const { ESTIMATE_STATUSES } = require("../config/leadOptions");

const itemSchema = new mongoose.Schema(
  {
    description: { type: String, required: [true, "Item description is required"], trim: true },
    amount: { type: Number, required: [true, "Item amount is required"], min: [0, "Item amount cannot be negative"] },
  },
  { _id: false }
);

const estimateSchema = new mongoose.Schema(
  {
    estimateNo: { type: String, required: true, unique: true },
    lead: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", required: [true, "Lead is required"] },
    treatment: { type: String, required: [true, "Treatment is required"], trim: true },
    items: {
      type: [itemSchema],
      validate: [(items) => items.length > 0, "Add at least one item"],
    },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0, min: [0, "Discount cannot be negative"] },
    total: { type: Number, default: 0 },
    validUntil: { type: Date, required: [true, "Valid until date is required"] },
    status: { type: String, enum: ESTIMATE_STATUSES, default: "Draft" },
    notes: { type: String, default: "", trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    sentAt: { type: Date, default: null },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

estimateSchema.index({ lead: 1, createdAt: -1 });

// Totals are always worked out on the server
estimateSchema.pre("validate", function () {
  this.subtotal = this.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  if (this.discount > this.subtotal) this.invalidate("discount", "Discount cannot be more than the subtotal");
  this.total = Math.max(this.subtotal - this.discount, 0);
});

module.exports = mongoose.model("Estimate", estimateSchema);
