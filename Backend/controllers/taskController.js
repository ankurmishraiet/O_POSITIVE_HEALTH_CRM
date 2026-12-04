// controllers/taskController.js
// Each function here does ONE job, for example "get all tasks".
//   req = what the frontend sent to us
//   res = what we send back

const Task = require("../models/Task");

const PRIORITIES = ["Low", "Medium", "High"];
const STATUSES = ["Pending", "In Progress", "Completed"];

// Takes only the fields we allow from req.body (ignores anything extra, like id or createdAt)
function pickFields(body) {
  return {
    title: String(body.title || "").trim(),
    description: body.description || "",
    assignedTo: body.assignedTo || "",
    priority: body.priority || "Medium",
    status: body.status || "Pending",
    dueDate: body.dueDate || "",
  };
}

// Checks the task. Returns a message if something is wrong, or "" if all is fine.
function findProblem(task) {
  if (!task.title) return "Task title is required";
  if (!PRIORITIES.includes(task.priority)) return "Invalid priority";
  if (!STATUSES.includes(task.status)) return "Invalid status";
  if (task.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
    return "Due date must look like 2026-12-03";
  }
  return "";
}

// Sends the right error message back
function sendError(res, error) {
  if (error.name === "CastError") {
    return res.status(404).json({ message: "Task not found" }); // the id was not valid
  }
  console.log("Task error:", error.message);
  res.status(500).json({ message: error.message });
}

// ---------------------------------------------------------
// 1. GET ALL TASKS
//    GET /api/tasks
//    The React page does the search, filters and sorting itself, so we send everything.
// ---------------------------------------------------------
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 }); // newest first
    res.json(tasks);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------------------------------------------------------
// 2. CREATE A TASK
//    POST /api/tasks
// ---------------------------------------------------------
const createTask = async (req, res) => {
  try {
    const fields = pickFields(req.body);

    const problem = findProblem(fields);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const task = await Task.create(fields);
    res.status(201).json(task);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------------------------------------------------------
// 3. EDIT A TASK
//    PUT /api/tasks/:id
// ---------------------------------------------------------
const updateTask = async (req, res) => {
  try {
    const fields = pickFields(req.body);

    const problem = findProblem(fields);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    // { new: true } means "give me the task AFTER the change"
    const task = await Task.findByIdAndUpdate(req.params.id, fields, { new: true });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------------------------------------------------------
// 4. CHANGE ONLY THE STATUS (the round tick button)
//    PATCH /api/tasks/:id/status      body: { "status": "Completed" }
// ---------------------------------------------------------
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, { status }, { new: true });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------------------------------------------------------
// 5. DELETE A TASK
//    DELETE /api/tasks/:id
// ---------------------------------------------------------
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted" });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getTasks, createTask, updateTask, updateStatus, deleteTask };