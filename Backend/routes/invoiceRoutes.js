const express = require("express");
const {
  getInvoices,
  getInvoiceStats,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
} = require("../controllers/invoiceController");

const router = express.Router();

router.route("/").get(getInvoices).post(createInvoice);
router.get("/stats", getInvoiceStats);
router.route("/:id").get(getInvoice).put(updateInvoice).delete(deleteInvoice);

module.exports = router;