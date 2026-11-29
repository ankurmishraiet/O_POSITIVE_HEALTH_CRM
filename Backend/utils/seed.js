const dotenv = require("dotenv");
dotenv.config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");

const User = require("../models/User");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const LabReport = require("../models/LabReport");
const TreatmentPlan = require("../models/TreatmentPlan");
const Invoice = require("../models/Invoice");
const MedicalRecord = require("../models/MedicalRecord");
const Message = require("../models/Message");
const Task = require("../models/Task");
const InventoryItem = require("../models/InventoryItem");
const Notification = require("../models/Notification");
const { dayRange } = require("./dateHelpers");

const seed = async () => {
  await connectDB();

  // Remove old demo data
  const models = [User, Patient, Appointment, Prescription, LabReport, TreatmentPlan, Invoice, MedicalRecord, Message, Task, InventoryItem, Notification];
  for (const model of models) {
    await model.deleteMany();
  }

  // Demo doctor (login with this)
  await User.create({
    name: "Dr. Rohan Mehta",
    email: "rohan@medicore.ai",
    password: "doctor123",
    specialty: "Cardiologist",
    department: "Cardiology Department",
    hospital: "CityCare Multi-Speciality Hospital",
  });

  // Patients
  const [arjun, neha, vikram, pooja, rakesh, ananya, mohit, priya, savitri] = await Patient.insertMany([
    { name: "Arjun Sharma", age: 45, gender: "Male", bloodGroup: "B+", conditions: "Hypertension", riskLevel: "Low" },
    { name: "Neha Kapoor", age: 38, gender: "Female", bloodGroup: "O+", conditions: "Chest discomfort", riskLevel: "Low" },
    { name: "Vikram Singh", age: 52, gender: "Male", bloodGroup: "A+", conditions: "High cholesterol", riskLevel: "Low" },
    { name: "Pooja Verma", age: 33, gender: "Female", bloodGroup: "AB+", conditions: "", riskLevel: "Low" },
    { name: "Rakesh Patel", age: 58, gender: "Male", bloodGroup: "B-", conditions: "Diabetes, hypertension", riskLevel: "High", riskNote: "High BP + Diabetic" },
    { name: "Ananya Joshi", age: 29, gender: "Female", bloodGroup: "O-", conditions: "", riskLevel: "Low" },
    { name: "Mohit Bansal", age: 47, gender: "Male", bloodGroup: "A-", conditions: "High cholesterol", riskLevel: "Medium", riskNote: "High Cholesterol" },
    { name: "Priya Nair", age: 41, gender: "Female", bloodGroup: "B+", conditions: "", riskLevel: "Low" },
    { name: "Savitri Devi", age: 68, gender: "Female", bloodGroup: "O+", conditions: "Cardiac history", riskLevel: "Medium", riskNote: "Age 68 - Cardiac History" },
  ]);

  // Appointments for today
  const { start: today } = dayRange();
  await Appointment.insertMany([
    { patient: arjun._id, date: today, time: "09:30", type: "Follow-up", status: "Confirmed", queueStatus: "Completed", waitMinutes: 10 },
    { patient: neha._id, date: today, time: "10:15", type: "Consultation", status: "Confirmed", queueStatus: "Completed", waitMinutes: 15 },
    { patient: vikram._id, date: today, time: "11:00", type: "ECG Review", status: "Pending", queueStatus: "In Consultation", waitMinutes: 20 },
    { patient: pooja._id, date: today, time: "12:00", type: "Consultation", status: "Confirmed", queueStatus: "Waiting", waitMinutes: 25 },
    { patient: rakesh._id, date: today, time: "14:00", type: "Follow-up", status: "Pending", queueStatus: "Waiting", waitMinutes: 45 },
    { patient: ananya._id, date: today, time: "15:00", type: "Follow-up", status: "Confirmed", queueStatus: "Waiting", waitMinutes: 12 },
    { patient: mohit._id, date: today, time: "16:00", type: "Consultation", status: "Confirmed", queueStatus: "Waiting", waitMinutes: 18 },
    { patient: priya._id, date: today, time: "17:00", type: "ECG Review", status: "Pending", queueStatus: "No Show" },
  ]);

  await Prescription.insertMany([
    { patient: rakesh._id, medicine: "Metformin", dosage: "500 mg twice a day", duration: "30 days", status: "Pending" },
    { patient: mohit._id, medicine: "Atorvastatin", dosage: "10 mg at night", duration: "30 days", status: "Pending" },
    { patient: arjun._id, medicine: "Amlodipine", dosage: "5 mg once a day", duration: "30 days", status: "Issued" },
  ]);

  await LabReport.insertMany([
    { patient: arjun._id, testName: "Lipid Profile", result: "Total cholesterol 210 mg/dL", status: "Pending Review" },
    { patient: vikram._id, testName: "ECG", result: "Normal sinus rhythm", status: "Pending Review" },
    { patient: neha._id, testName: "Blood Sugar (Fasting)", result: "92 mg/dL", status: "Reviewed" },
  ]);

  await TreatmentPlan.insertMany([
    { patient: rakesh._id, title: "BP and sugar control", description: "Diet changes, daily walk, monthly review", status: "Active" },
    { patient: savitri._id, title: "Cardiac rehab", description: "Supervised light exercise, medicines, regular ECG", status: "Active" },
  ]);

  await Invoice.insertMany([
    { patient: arjun._id, description: "Consultation fee", amount: 800, status: "Paid" },
    { patient: neha._id, description: "Consultation and ECG", amount: 1500, status: "Unpaid" },
  ]);

  await MedicalRecord.insertMany([
    { patient: arjun._id, note: "Follow-up visit - BP stable, medication adjusted." },
    { patient: neha._id, note: "Complaints of chest discomfort. ECG normal." },
    { patient: vikram._id, note: "Reviewed lab reports. Cholesterol levels high." },
    { patient: rakesh._id, note: "Sugar levels fluctuating, diet plan discussed." },
  ]);

  await Message.insertMany([
    { senderName: "Reception", content: "Rakesh Patel has arrived.", isRead: false },
    { senderName: "Lab Team", content: "Lipid profile for Arjun Sharma is ready.", isRead: false },
    { senderName: "Pharmacy", content: "Atorvastatin stock updated.", isRead: false },
  ]);

  await Task.insertMany([
    { title: "Review pending lab reports", dueDate: today },
    { title: "Call Savitri Devi for follow-up", dueDate: today },
    { title: "Sign pending prescriptions", dueDate: today, done: true },
  ]);

  await InventoryItem.insertMany([
    { name: "ECG Electrodes", quantity: 120, unit: "pcs", lowStockLimit: 50 },
    { name: "Disposable Gloves", quantity: 30, unit: "boxes", lowStockLimit: 40 },
    { name: "BP Monitor Cuffs", quantity: 8, unit: "pcs", lowStockLimit: 5 },
  ]);

  await Notification.insertMany([
    { title: "Lab report ready", message: "Lab report for Arjun Sharma is ready." },
    { title: "New appointment request", message: "New appointment request from Priya Nair." },
    { title: "Prescription alert", message: "18 pending prescriptions." },
  ]);

  console.log("Demo data added. Login: rohan@medicore.ai / doctor123");
  await mongoose.connection.close();
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
