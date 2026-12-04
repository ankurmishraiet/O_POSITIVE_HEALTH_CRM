// controllers/inventoryController.js
// Each function here does ONE job, for example "get all products".
//   req = what the frontend sent to us
//   res = what we send back

const InventoryItem = require("../models/InventoryItem");

const CATEGORIES = [
  "Medicines",
  "Medical Equipment",
  "Surgical Supplies",
  "Consumables",
  "Laboratory Supplies",
];

// Takes only the fields we allow from req.body (ignores anything extra, like id or createdAt)
function pickFields(body) {
  return {
    name: body.name,
    sku: body.sku,
    category: body.category,
    quantity: Number(body.quantity),
    unit: body.unit,
    price: Number(body.price),
    supplier: body.supplier,
    reorderLevel: Number(body.reorderLevel),
    expiryDate: body.expiryDate,
  };
}

// Checks the product. Returns a message if something is wrong, or "" if all is fine.
function findProblem(item) {
  if (!item.name || !item.sku) return "Product name and SKU are required";
  if (!CATEGORIES.includes(item.category)) return "Invalid category";
  if (Number.isNaN(item.quantity) || item.quantity < 0) return "Quantity cannot be negative";
  if (Number.isNaN(item.price) || item.price < 0) return "Price cannot be negative";
  if (Number.isNaN(item.reorderLevel) || item.reorderLevel < 0) return "Reorder level cannot be negative";
  return "";
}

// Sends the right error message back
function sendError(res, error) {
  if (error.code === 11000) {
    // 11000 is MongoDB's code for "this value already exists"
    return res.status(400).json({ message: "A product with this SKU already exists" });
  }
  if (error.name === "CastError") {
    return res.status(404).json({ message: "Product not found" }); // the id was not valid
  }
  console.log("Inventory error:", error.message);
  res.status(500).json({ message: error.message });
}

// ---------------------------------------------------------
// 1. GET ALL PRODUCTS
//    GET /api/inventory
//    The React page does the search and filters itself, so we send everything.
// ---------------------------------------------------------
const getItems = async (req, res) => {
  try {
    const items = await InventoryItem.find().sort({ createdAt: 1 }); // oldest first
    res.json(items);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------------------------------------------------------
// 2. ADD A PRODUCT
//    POST /api/inventory
// ---------------------------------------------------------
const createItem = async (req, res) => {
  try {
    const fields = pickFields(req.body);

    const problem = findProblem(fields);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const item = await InventoryItem.create(fields);
    res.status(201).json(item);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------------------------------------------------------
// 3. EDIT A PRODUCT
//    PUT /api/inventory/:id
// ---------------------------------------------------------
const updateItem = async (req, res) => {
  try {
    const fields = pickFields(req.body);

    const problem = findProblem(fields);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    // { new: true } means "give me the product AFTER the change"
    const item = await InventoryItem.findByIdAndUpdate(req.params.id, fields, { new: true });

    if (!item) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(item);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------------------------------------------------------
// 4. CHANGE STOCK WITH THE + AND - BUTTONS
//    PATCH /api/inventory/:id/stock      body: { "amount": 1 } or { "amount": -1 }
// ---------------------------------------------------------
const updateStock = async (req, res) => {
  try {
    const amount = Number(req.body.amount);

    if (!Number.isInteger(amount)) {
      return res.status(400).json({ message: "Amount must be a whole number" });
    }

    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (item.quantity + amount < 0) {
      return res.status(400).json({ message: "Stock quantity cannot be negative" });
    }

    item.quantity = item.quantity + amount;
    await item.save();

    res.json(item);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------------------------------------------------------
// 5. DELETE A PRODUCT
//    DELETE /api/inventory/:id
// ---------------------------------------------------------
const deleteItem = async (req, res) => {
  try {
    const item = await InventoryItem.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted" });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getItems, createItem, updateItem, updateStock, deleteItem };