const Invoice = require("../models/Invoice");
const Patient = require("../models/Patient");
const asyncHandler = require("../utils/asyncHandler");

const PATIENT_FIELDS = "name age gender phone";

// A paid invoice cannot go back to Unpaid and its amount cannot change
const checkPaidInvoice = (res, existing, changes) => {
  if (existing.status !== "Paid") return;

  const reopened = changes.status === "Unpaid";
  const amountChanged = changes.amount !== undefined && Number(changes.amount) !== existing.amount;

  if (reopened || amountChanged) {
    res.status(400);
    throw new Error("A paid invoice cannot be changed");
  }
};

// GET /api/invoices?search=consultation&status=Unpaid&patient=<id>
const getInvoices = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.patient) filter.patient = req.query.patient;
  if (req.query.status) filter.status = req.query.status;

  if (req.query.search) {
    // Escape special characters so the search text is treated as plain text
    const text = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const patients = await Patient.find({ name: { $regex: text, $options: "i" } }).select("_id");

    filter.$or = [
      { description: { $regex: text, $options: "i" } },
      { patient: { $in: patients.map((p) => p._id) } },
    ];
  }

  const invoices = await Invoice.find(filter)
    .populate("patient", PATIENT_FIELDS)
    .sort({ createdAt: -1 });

  res.json(invoices);
});

// GET /api/invoices/stats
const getInvoiceStats = asyncHandler(async (req, res) => {
  const rows = await Invoice.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 }, amount: { $sum: "$amount" } } },
  ]);

  const pick = (status) => rows.find((row) => row._id === status) || { count: 0, amount: 0 };
  const paid = pick("Paid");
  const unpaid = pick("Unpaid");

  res.json({
    total: { count: paid.count + unpaid.count, amount: paid.amount + unpaid.amount },
    paid: { count: paid.count, amount: paid.amount },
    unpaid: { count: unpaid.count, amount: unpaid.amount },
  });
});

// GET /api/invoices/:id
const getInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id).populate("patient", PATIENT_FIELDS);

  if (!invoice) {
    res.status(404);
    throw new Error("Invoice not found");
  }
  res.json(invoice);
});

// POST /api/invoices
const createInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.create(req.body);
  res.status(201).json(await invoice.populate("patient", PATIENT_FIELDS));
});

// PUT /api/invoices/:id
const updateInvoice = asyncHandler(async (req, res) => {
  const existing = await Invoice.findById(req.params.id);

  if (!existing) {
    res.status(404);
    throw new Error("Invoice not found");
  }

  checkPaidInvoice(res, existing, req.body);

  const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("patient", PATIENT_FIELDS);

  res.json(invoice);
});

// DELETE /api/invoices/:id
const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findByIdAndDelete(req.params.id);

  if (!invoice) {
    res.status(404);
    throw new Error("Invoice not found");
  }
  res.json({ message: "Invoice deleted" });
});

module.exports = {
  getInvoices,
  getInvoiceStats,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
};