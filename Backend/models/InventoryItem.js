const mongoose = require("mongoose");

const inventoryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Item name is required"] },
    quantity: { type: Number, default: 0 },
    unit: { type: String, default: "pcs" },
    lowStockLimit: { type: Number, default: 10 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InventoryItem", inventoryItemSchema);
