// routes/inventoryRoutes.js
// Connects each URL to a function in the controller.
// All of these start with /api/inventory (set in server.js).

const express = require("express");
const {
  getItems,
  createItem,
  updateItem,
  updateStock,
  deleteItem,
} = require("../controllers/inventoryController");

const router = express.Router();

// IMPORTANT: protect these routes with the SAME login check your teammate uses
// on her routes (for example patients). Open one of her route files, copy the
// "require" line and the line that uses it, and paste them here. Example:
//
//   const { protect } = require("../middleware/authMiddleware");
//   router.use(protect);

router.get("/", getItems);                 // all products
router.post("/", createItem);              // add a product
router.put("/:id", updateItem);            // edit a product
router.patch("/:id/stock", updateStock);   // + and - buttons
router.delete("/:id", deleteItem);         // delete a product

module.exports = router;