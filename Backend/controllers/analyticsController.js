// controllers/analyticsController.js
// Calculates the numbers for the Analytics page from data that already exists:
// Patients, Appointments and Invoices (your teammate's modules).
//
//   GET /api/analytics?range=week | month | 3months | year
//
// We do not need new models. We use the ones already registered by the other routes.
// All the counting is done with plain JavaScript (filter, map), so it is easy to follow.

const mongoose = require("mongoose");

const DAY = 24 * 60 * 60 * 1000;
const RANGES = ["week", "month", "3months", "year"];

const PERIOD_LABELS = {
  week: "Last 7 days",
  month: "Last 30 days",
  "3months": "Last 3 months",
  year: "Last 12 months",
};

// ---------------------------------------------------------
// Small helpers
// ---------------------------------------------------------

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Gives back the first date found in the fields we list, or null
const dateOf = (doc, fields) => {
  for (const field of fields) {
    if (doc[field]) {
      const d = new Date(doc[field]);
      if (!isNaN(d.getTime())) return d;
    }
  }
  return null;
};

// Each module may name its date or amount field differently, so we try the common names.
// If your teammate's field has another name, add it to the list.
const patientDate = (p) => dateOf(p, ["createdAt", "registeredAt", "registrationDate"]);
const appointmentDate = (a) => dateOf(a, ["date", "appointmentDate", "scheduledAt", "createdAt"]);
const invoiceDate = (i) => dateOf(i, ["date", "invoiceDate", "issueDate", "createdAt"]);

const invoiceAmount = (invoice) => {
  for (const field of ["total", "totalAmount", "amount", "grandTotal"]) {
    const value = Number(invoice[field]);
    if (!isNaN(value) && invoice[field] !== undefined && invoice[field] !== null) return value;
  }
  return 0;
};

// Only paid invoices count as revenue. If an invoice has no status at all, we count it.
const isPaid = (invoice) => {
  const status = String(invoice.status || invoice.paymentStatus || "").toLowerCase();
  if (!status) return true;
  return status === "paid";
};

// Every status becomes one of 3 groups for the donut chart
const statusOf = (appointment) => {
  const status = String(appointment.status || "").toLowerCase();
  if (status.includes("complet")) return "Completed";
  if (status.includes("cancel")) return "Cancelled";
  return "Pending"; // pending, confirmed, scheduled...
};

const departmentOf = (appointment) => {
  for (const field of ["department", "specialty", "specialization"]) {
    if (typeof appointment[field] === "string" && appointment[field].trim()) {
      return appointment[field].trim();
    }
  }
  return "General";
};

const inRange = (date, start, end) => date !== null && date >= start && date < end;

// Change in percent between this period and the one before.
// Returns null when the earlier period had nothing to compare with.
const percentChange = (current, previous) => {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
};

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

// ---------------------------------------------------------
// The time slots for the charts, for example 12 months or 7 days
// ---------------------------------------------------------

function buildBuckets(range) {
  const today = startOfDay(new Date());
  const buckets = [];

  if (range === "year") {
    // 12 months, one slot per month
    for (let i = 11; i >= 0; i--) {
      const start = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const end = new Date(today.getFullYear(), today.getMonth() - i + 1, 1);
      buckets.push({ label: start.toLocaleDateString("en-IN", { month: "short" }), start, end });
    }
    return buckets;
  }

  // week = 7 daily slots, month = 30 daily slots, 3months = 13 weekly slots
  const count = range === "week" ? 7 : range === "month" ? 30 : 13;
  const stepDays = range === "3months" ? 7 : 1;
  const endOfRange = new Date(today.getTime() + DAY); // tomorrow at 00:00

  for (let i = count - 1; i >= 0; i--) {
    const end = new Date(endOfRange.getTime() - i * stepDays * DAY);
    const start = new Date(end.getTime() - stepDays * DAY);

    const label =
      range === "week"
        ? start.toLocaleDateString("en-IN", { weekday: "short" })
        : start.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

    buckets.push({ label, start, end });
  }
  return buckets;
}

// ---------------------------------------------------------
// GET /api/analytics
// ---------------------------------------------------------
const getAnalytics = async (req, res) => {
  try {
    const range = RANGES.includes(req.query.range) ? req.query.range : "year";

    // The models were registered when the other routes were loaded
    const Patient = mongoose.models.Patient;
    const Appointment = mongoose.models.Appointment;
    const Invoice = mongoose.models.Invoice;

    // If a model has another name, the page shows a note about it
    const missing = [];
    if (!Patient) missing.push("Patient");
    if (!Appointment) missing.push("Appointment");
    if (!Invoice) missing.push("Invoice");

    const patients = Patient ? await Patient.find().lean() : [];
    const appointments = Appointment ? await Appointment.find().lean() : [];
    const invoices = Invoice ? await Invoice.find().lean() : [];

    // The period we show, and the same-sized period just before it (to compare)
    const buckets = buildBuckets(range);
    const start = buckets[0].start;
    const end = buckets[buckets.length - 1].end;
    const previousStart = new Date(start.getTime() - (end.getTime() - start.getTime()));

    // ----- Patients -----
    const newPatients = patients.filter((p) => inRange(patientDate(p), start, end)).length;
    const previousNewPatients = patients.filter((p) =>
      inRange(patientDate(p), previousStart, start)
    ).length;

    // ----- Appointments -----
    const currentAppointments = appointments.filter((a) => inRange(appointmentDate(a), start, end));
    const previousAppointments = appointments.filter((a) =>
      inRange(appointmentDate(a), previousStart, start)
    );

    const countStatus = (list, status) => list.filter((a) => statusOf(a) === status).length;
    const completed = countStatus(currentAppointments, "Completed");
    const cancelled = countStatus(currentAppointments, "Cancelled");
    const pending = countStatus(currentAppointments, "Pending");

    const rateOf = (list) =>
      list.length === 0 ? 0 : Math.round((countStatus(list, "Completed") / list.length) * 100);
    const completionRate = rateOf(currentAppointments);
    const previousRate = rateOf(previousAppointments);

    // ----- Revenue -----
    const paidInvoices = invoices.filter(isPaid);
    const sumRevenue = (from, to) =>
      paidInvoices
        .filter((i) => inRange(invoiceDate(i), from, to))
        .reduce((sum, i) => sum + invoiceAmount(i), 0);

    const revenue = sumRevenue(start, end);
    const previousRevenue = sumRevenue(previousStart, start);

    // ----- Charts: one value for every time slot -----
    const patientGrowth = buckets.map((bucket) => ({
      label: bucket.label,
      patients: patients.filter((p) => inRange(patientDate(p), bucket.start, bucket.end)).length,
    }));

    const revenueTrend = buckets.map((bucket) => ({
      label: bucket.label,
      revenue: sumRevenue(bucket.start, bucket.end),
    }));

    // ----- Departments (appointments grouped by department) -----
    const visitsByDepartment = {};
    currentAppointments.forEach((a) => {
      const name = departmentOf(a);
      visitsByDepartment[name] = (visitsByDepartment[name] || 0) + 1;
    });

    const sortedDepartments = Object.keys(visitsByDepartment)
      .map((name) => ({ name, visits: visitsByDepartment[name] }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 6);

    const mostVisits = sortedDepartments.length ? sortedDepartments[0].visits : 0;
    const departments = sortedDepartments.map((d) => ({
      ...d,
      percentage: mostVisits ? Math.round((d.visits / mostVisits) * 100) : 0,
    }));

    // ----- Short insights for the "Recent Insights" list -----
    const activities = [
      {
        type: "patients",
        title: "New patient registrations",
        description: `${plural(newPatients, "new patient")} registered`,
      },
      {
        type: "completed",
        title: "Appointments completed",
        description: `${plural(completed, "appointment")} completed`,
      },
      {
        type: "revenue",
        title: "Revenue collected",
        description: `₹${revenue.toLocaleString("en-IN")} collected from paid invoices`,
      },
      {
        type: "cancelled",
        title: "Appointments cancelled",
        description: `${plural(cancelled, "appointment")} cancelled`,
      },
    ];

    res.json({
      range,
      periodLabel: PERIOD_LABELS[range],
      missing,
      newPatients,
      stats: {
        // the value is ALL patients, the change compares NEW patients with the period before
        totalPatients: { value: patients.length, change: percentChange(newPatients, previousNewPatients) },
        appointments: {
          value: currentAppointments.length,
          change: percentChange(currentAppointments.length, previousAppointments.length),
        },
        revenue: { value: revenue, change: percentChange(revenue, previousRevenue) },
        // for the rate, the change is in percentage points (for example +4)
        completionRate: {
          value: completionRate,
          change: previousAppointments.length === 0 ? null : completionRate - previousRate,
        },
      },
      patientGrowth,
      revenueTrend,
      appointmentStatus: [
        { name: "Completed", value: completed },
        { name: "Pending", value: pending },
        { name: "Cancelled", value: cancelled },
      ],
      departments,
      activities,
    });
  } catch (error) {
    console.log("Analytics error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAnalytics };