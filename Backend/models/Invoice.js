const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: [true, "Patient is required"] },
    description: { type: String, default: "", trim: true },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [1, "Amount must be greater than 0"],
    },
    status: {
      type: String,
      enum: { values: ["Paid", "Unpaid"], message: "Status must be Paid or Unpaid" },
      default: "Unpaid",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);