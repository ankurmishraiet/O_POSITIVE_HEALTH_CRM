// models/InventoryItem.js
// Tells MongoDB what ONE inventory product looks like.

const mongoose = require("mongoose");

const inventoryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true }, // no two products can share an SKU
    category: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "Pieces" },
    price: { type: Number, required: true, min: 0 },
    supplier: { type: String, default: "" },
    reorderLevel: { type: Number, required: true, min: 0 },
    expiryDate: { type: String, default: "" }, // written like "2027-08-15", or empty
  },
  { timestamps: true } // MongoDB adds createdAt and updatedAt for us
);

// The React page uses "id", so we send "id" and hide the extra database fields
inventoryItemSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("InventoryItem", inventoryItemSchema);