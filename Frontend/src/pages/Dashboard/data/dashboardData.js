// Demo data for the Dashboard page.
// Later this can be replaced with data from the backend API.

import {
  Users,
  Pill,
  FlaskConical,
  UserCheck,
  TriangleAlert,
  ClipboardList,
  FolderOpen,
  CalendarDays,
  CalendarCheck,
  CalendarPlus,
  ShieldCheck,
} from "lucide-react";

export const doctor = {
  name: "Dr. Rohan Mehta",
  shortName: "Dr. Mehta",
  department: "Cardiology Department",
  hospital: "CityCare Multi-Speciality Hospital",
};

// The 5 cards at the top
export const stats = [
  { id: "patients", label: "Total Patients Today", value: 42, change: "12% from yesterday", to: "/patients", icon: Users, color: "blue" },
  { id: "prescriptions", label: "Pending Prescriptions", value: 18, change: "8% from yesterday", to: "/prescriptions", icon: Pill, color: "orange" },
  { id: "labs", label: "Lab Reports to Review", value: 26, change: "15% from yesterday", to: "/lab-reports", icon: FlaskConical, color: "indigo" },
  { id: "followups", label: "Follow-up Patients", value: 31, change: "10% from yesterday", to: "/appointments", icon: UserCheck, color: "green" },
  { id: "alerts", label: "Emergency Alerts", value: 3, linkText: "View all alerts", to: "/patients", icon: TriangleAlert, color: "red" },
];

// Used in "Today's Appointments" and "Today's Schedule"
export const appointments = [
  { id: 1, time: "09:30 AM", name: "Arjun Sharma", type: "Follow-up", status: "Confirmed" },
  { id: 2, time: "10:15 AM", name: "Neha Kapoor", type: "Consultation", status: "Confirmed" },
  { id: 3, time: "11:00 AM", name: "Vikram Singh", type: "ECG Review", status: "Pending" },
  { id: 4, time: "12:00 PM", name: "Pooja Verma", type: "Consultation", status: "Confirmed" },
  { id: 5, time: "02:00 PM", name: "Rakesh Patel", type: "Follow-up", status: "Pending" },
];

export const quickLinks = [
  { id: 1, label: "Patient Records", to: "/patients", icon: Users },
  { id: 2, label: "Appointments", to: "/appointments", icon: CalendarDays },
  { id: 3, label: "Prescriptions", to: "/prescriptions", icon: Pill },
  { id: 4, label: "Lab Reports", to: "/lab-reports", icon: FlaskConical },
  { id: 5, label: "Treatment Plans", to: "/treatment-plans", icon: ClipboardList },
  { id: 6, label: "Medical History", to: "/medical-records", icon: FolderOpen },
];

// Patient queue donut chart
export const queue = {
  items: [
    { id: "waiting", label: "Waiting", count: 14, color: "#3b82f6" },
    { id: "consultation", label: "In Consultation", count: 16, color: "#14b8a6" },
    { id: "completed", label: "Completed", count: 10, color: "#86efac" },
    { id: "noshow", label: "No Show", count: 2, color: "#f87171" },
  ],
  averageWait: "18 mins",
  longestWait: "45 mins",
};

export const upcomingConsultations = [
  { id: 1, time: "01:00 PM", name: "Ananya Joshi", type: "Follow-up" },
  { id: 2, time: "03:00 PM", name: "Mohit Bansal", type: "Consultation" },
  { id: 3, time: "04:00 PM", name: "Priya Nair", type: "ECG Review" },
];

export const recentNotes = [
  { id: 1, name: "Arjun Sharma", note: "Follow-up visit - BP stable, medication adjusted.", time: "Today, 09:20 AM" },
  { id: 2, name: "Neha Kapoor", note: "Complaints of chest discomfort. ECG normal.", time: "Today, 10:10 AM" },
  { id: 3, name: "Vikram Singh", note: "Reviewed lab reports. Cholesterol levels high.", time: "Today, 10:45 AM" },
];

export const riskAlerts = [
  { id: 1, level: "High", name: "Rakesh Patel", reason: "High BP + Diabetic" },
  { id: 2, level: "Medium", name: "Savitri Devi", reason: "Age 68 - Cardiac History" },
  { id: 3, level: "Medium", name: "Mohit Bansal", reason: "High Cholesterol" },
];

export const reminders = [
  { id: 1, text: "5 Follow-ups due today", action: "View", to: "/appointments", icon: CalendarCheck, color: "blue" },
  { id: 2, text: "12 Lab reports pending review", action: "Review", to: "/lab-reports", icon: FlaskConical, color: "indigo" },
  { id: 3, text: "18 Prescriptions pending", action: "Review", to: "/prescriptions", icon: Pill, color: "green" },
  { id: 4, text: "3 Insurance approvals pending", action: "View", to: "/billing", icon: ShieldCheck, color: "red" },
  { id: 5, text: "2 Appointments need confirmation", action: "Confirm", to: "/appointments", icon: CalendarPlus, color: "orange" },
];

export const notifications = [
  { id: 1, text: "Lab report for Arjun Sharma is ready.", time: "10 mins ago", icon: FlaskConical, color: "indigo" },
  { id: 2, text: "New appointment request from Priya Nair.", time: "30 mins ago", icon: CalendarPlus, color: "green" },
  { id: 3, text: "Prescription alert: 18 pending prescriptions.", time: "1 hour ago", icon: Pill, color: "red" },
];

// Quick buttons and demo replies for the AI Assistant chat
export const chatQuickActions = ["Summarize Patient", "Suggest Diagnosis", "Check Drug Interaction"];

export const chatReplies = {
  "Summarize Patient":
    "Rakesh Patel, 58 years. High BP and diabetes. Sugar levels are fluctuating, so review his diet plan and medicines today.",
  "Suggest Diagnosis":
    "Please tell me the patient's symptoms and I will suggest possible conditions to check. This is only a helper, not a final diagnosis.",
  "Check Drug Interaction":
    "Tell me the two medicines to check. Example: Aspirin and Warfarin can increase the risk of bleeding.",
};