const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    description: { type: String, default: "" },
    amount: { type: Number, required: [true, "Amount is required"] },
    status: { type: String, enum: ["Paid", "Unpaid"], default: "Unpaid" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);
