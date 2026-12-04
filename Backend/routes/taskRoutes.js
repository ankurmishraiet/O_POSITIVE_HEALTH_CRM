// routes/taskRoutes.js
// Connects each URL to a function in the controller.
// All of these start with /api/tasks (set in server.js).

const express = require("express");
const {
  getTasks,
  createTask,
  updateTask,
  updateStatus,
  deleteTask,
} = require("../controllers/taskController");

const router = express.Router();

// IMPORTANT: protect these routes with the SAME login check your teammate uses
// on her routes (for example patients). Open one of her route files, copy the
// "require" line and the line that uses it, and paste them here. Example:
//
//   const { protect } = require("../middleware/authMiddleware");
//   router.use(protect);

router.get("/", getTasks);                 // all tasks
router.post("/", createTask);              // create a task
router.put("/:id", updateTask);            // edit a task
router.patch("/:id/status", updateStatus); // change only the status
router.delete("/:id", deleteTask);         // delete a task

module.exports = router;