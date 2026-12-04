// services/tasksService.js
// All talking to the backend for Tasks happens here.
// We use the shared request() function, so the login token is added for us.

import { request } from "./api";

const BASE = "/tasks";

// The names we want on the page. Anything else the backend sends is turned into one of these.
const PRIORITY_NAMES = { low: "Low", medium: "Medium", high: "High" };

const STATUS_NAMES = {
  pending: "Pending",
  todo: "Pending",
  "in progress": "In Progress",
  "in-progress": "In Progress",
  inprogress: "In Progress",
  completed: "Completed",
  done: "Completed",
};

// Makes every task look the way the page expects,
// even if the backend uses slightly different names or leaves a field empty.
// This stops errors like "Cannot read properties of undefined".
function fixTask(task) {
  const priority = String(task.priority || "").toLowerCase();
  const status = String(task.status || "").toLowerCase();

  return {
    ...task,
    id: task.id || task._id,
    title: task.title || task.name || "",
    description: task.description || "",
    assignedTo: task.assignedTo || task.assignee || "",
    priority: PRIORITY_NAMES[priority] || "Medium",
    status: STATUS_NAMES[status] || "Pending",
    // keep only "2026-12-03" even if the backend sends "2026-12-03T00:00:00.000Z"
    dueDate: String(task.dueDate || task.due_date || "").slice(0, 10),
  };
}

// 1. Get all tasks
export async function getTasks() {
  const data = await request(BASE);

  // The answer is normally a list. Some backends send { data: [...] } or { tasks: [...] }.
  const list = Array.isArray(data) ? data : data.data || data.tasks || [];

  return list.map(fixTask);
}

// 2. Create a task. "task" is the form data (title, description, ...)
export async function createTask(task) {
  const saved = await request(BASE, { method: "POST", body: JSON.stringify(task) });
  return fixTask(saved);
}

// 3. Edit a task
export async function updateTask(id, task) {
  const saved = await request(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify(task) });
  return fixTask(saved);
}

// 4. Change only the status, for example "Completed"
export async function updateTaskStatus(id, status) {
  const saved = await request(`${BASE}/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return fixTask(saved);
}

// 5. Delete a task
export function deleteTask(id) {
  return request(`${BASE}/${id}`, { method: "DELETE" });
}