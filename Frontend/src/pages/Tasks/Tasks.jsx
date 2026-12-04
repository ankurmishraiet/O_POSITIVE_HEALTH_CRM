import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  CalendarDays,
  Clock,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  ListTodo,
  AlertCircle,
  X,
  ArrowUpDown,
  Flag,
} from "lucide-react";

// Change this path if your Tasks folder is somewhere else
import {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask as deleteTaskFromServer,
} from "../../services/tasksService";

import "./Tasks.css";

// ---------------------------------------------------------
// Lists and settings
// ---------------------------------------------------------

const tabs = ["All", "Pending", "In Progress", "Completed", "Overdue"];

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "due", label: "Due date (soonest)" },
  { value: "priority", label: "Priority (high first)" },
];

const priorityOrder = { High: 0, Medium: 1, Low: 2 };

const emptyForm = {
  title: "",
  description: "",
  assignedTo: "",
  priority: "Medium",
  status: "Pending",
  dueDate: "",
};

// ---------------------------------------------------------
// Small helper functions
// ---------------------------------------------------------

// How many days until the due date? (null = no due date, negative = already late)
const getDaysLeft = (task) => {
  if (!task.dueDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(`${task.dueDate}T00:00:00`);
  return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
};

// A task is overdue when its due date has passed and it is not completed
const isOverdue = (task) => {
  const daysLeft = getDaysLeft(task);
  return daysLeft !== null && daysLeft < 0 && task.status !== "Completed";
};

// Does this task belong to this tab?
const matchesTab = (task, tab) => {
  if (tab === "All") return true;
  if (tab === "Overdue") return isOverdue(task);
  return task.status === tab;
};

// "2026-12-03" -> "03 Dec 2026"
const formatDate = (dateString) =>
  new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// Text and color for the due date
const getDueInfo = (task) => {
  const daysLeft = getDaysLeft(task);

  if (daysLeft === null) return { text: "No due date", className: "" };

  const date = formatDate(task.dueDate);

  if (task.status === "Completed") return { text: date, className: "" };

  if (daysLeft < 0) {
    const days = Math.abs(daysLeft);
    return { text: `${date} · Overdue by ${days} day${days === 1 ? "" : "s"}`, className: "overdue" };
  }
  if (daysLeft === 0) return { text: `${date} · Due today`, className: "soon" };
  if (daysLeft <= 2) {
    return { text: `${date} · Due in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`, className: "soon" };
  }

  return { text: date, className: "" };
};

// "Nurse Priya" -> "NP"
const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

// Grey animated blocks shown while tasks are loading
const LoadingCards = () =>
  [1, 2, 3, 4].map((n) => <div className="task-skeleton" key={n} />);

// ---------------------------------------------------------
// The page
// ---------------------------------------------------------

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeFilter, setActiveFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All Priorities");
  const [sortBy, setSortBy] = useState("newest");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // The task that is being changed right now (so we can stop double clicks)
  const [busyId, setBusyId] = useState(null);

  // ----- Load tasks from the backend -----

  const loadTasks = async () => {
    setLoading(true);
    try {
      setTasks(await getTasks());
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Runs once, when the page opens
  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----- Numbers for the 4 cards and the progress bar -----

  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const progress = tasks.filter((t) => t.status === "In Progress").length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const completionPercent = total === 0 ? 0 : Math.round((completed / total) * 100);

  // How many tasks are in each tab (shown as small numbers on the tabs)
  const tabCounts = useMemo(() => {
    const counts = {};
    tabs.forEach((tab) => {
      counts[tab] = tasks.filter((task) => matchesTab(task, tab)).length;
    });
    return counts;
  }, [tasks]);

  // ----- Search, filter and sort -----

  const filteredTasks = tasks.filter((task) => {
    const text = search.toLowerCase();

    const matchesSearch =
      task.title.toLowerCase().includes(text) ||
      task.assignedTo.toLowerCase().includes(text) ||
      task.description.toLowerCase().includes(text);

    const matchesPriority =
      priorityFilter === "All Priorities" || task.priority === priorityFilter;

    return matchesSearch && matchesTab(task, activeFilter) && matchesPriority;
  });

  const visibleTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "priority") return priorityOrder[a.priority] - priorityOrder[b.priority];

    if (sortBy === "due") {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1; // tasks without a due date go last
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    }

    return 0; // newest first (the backend already sends them like this)
  });

  // ----- Create / Edit popup -----

  const openAddModal = () => {
    setEditingTask(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    // copy only the form fields (not id, createdAt and so on)
    setForm({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return; // do not close while saving
    setShowModal(false);
    setEditingTask(null);
    setForm(emptyForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) return;

    setSaving(true);
    try {
      if (editingTask) {
        const saved = await updateTask(editingTask.id, form);
        setTasks((prev) => prev.map((task) => (task.id === saved.id ? saved : task)));
      } else {
        const saved = await createTask(form);
        setTasks((prev) => [saved, ...prev]); // new tasks go on top
      }

      setSaving(false);
      setShowModal(false);
      setEditingTask(null);
      setForm(emptyForm);
    } catch (error) {
      setSaving(false);
      alert(error.message);
    }
  };

  // ----- Delete and tick buttons -----

  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    setBusyId(id);
    try {
      await deleteTaskFromServer(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (error) {
      alert(error.message);
    } finally {
      setBusyId(null);
    }
  };

  const toggleComplete = async (task) => {
    const newStatus = task.status === "Completed" ? "Pending" : "Completed";

    setBusyId(task.id);
    try {
      const saved = await updateTaskStatus(task.id, newStatus);
      setTasks((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
    } catch (error) {
      alert(error.message);
    } finally {
      setBusyId(null);
    }
  };

  // ----- The 4 cards at the top -----

  const stats = [
    { title: "Total Tasks", count: total, icon: <ListTodo />, className: "total" },
    { title: "Pending", count: pending, icon: <Clock />, className: "pending" },
    { title: "In Progress", count: progress, icon: <AlertCircle />, className: "progress" },
    { title: "Completed", count: completed, icon: <CheckCircle2 />, className: "completed" },
  ];

  // ---------------------------------------------------------
  // What we show on the screen
  // ---------------------------------------------------------

  return (
    <div className="tasks-page">
      {/* Page Header */}
      <div className="tasks-header">
        <div>
          <h1>Task Management</h1>
          <p>Manage and track your healthcare team's tasks.</p>
        </div>

        <button className="add-task-btn" onClick={openAddModal}>
          <Plus size={19} />
          Create New Task
        </button>
      </div>

      {/* Error message (for example when the backend is not running) */}
      {error && (
        <div className="task-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={loadTasks}>Try again</button>
        </div>
      )}

      {/* Statistics */}
      <div className="task-stats">
        {stats.map((stat) => (
          <div className={`task-stat-card ${stat.className}`} key={stat.title}>
            <div className={`task-stat-icon ${stat.className}`}>{stat.icon}</div>

            <div>
              <p>{stat.title}</p>
              <h2>{loading ? "–" : stat.count}</h2>
            </div>
          </div>
        ))}
      </div>

      {/* Task Section */}
      <div className="tasks-container">
        <div className="tasks-toolbar">
          <div>
            <h2>All Tasks</h2>
            <p>Manage your daily activities</p>
          </div>

          <div className="task-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search tasks..."
              aria-label="Search tasks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Progress bar */}
        <div className="task-progress">
          <div className="task-progress-text">
            <span>Overall progress</span>
            <strong>
              {completed} of {total} tasks completed ({completionPercent}%)
            </strong>
          </div>

          <div className="task-progress-bar">
            <div className="task-progress-fill" style={{ width: `${completionPercent}%` }} />
          </div>
        </div>

        {/* Tabs, priority filter and sorting */}
        <div className="task-filter-section">
          <div className="task-filters">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={activeFilter === tab ? "active" : ""}
                onClick={() => setActiveFilter(tab)}
              >
                {tab}
                <span className={`tab-count ${tab === "Overdue" && tabCounts[tab] > 0 ? "alert" : ""}`}>
                  {tabCounts[tab]}
                </span>
              </button>
            ))}
          </div>

          <div className="task-filter-controls">
            <div className="task-select-box">
              <Flag size={15} />
              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option>All Priorities</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>

            <div className="task-select-box">
              <ArrowUpDown size={15} />
              <select
                aria-label="Sort tasks"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Task List */}
        <div className="task-list">
          {loading ? (
            <LoadingCards />
          ) : visibleTasks.length === 0 ? (
            <div className="empty-tasks">
              <ListTodo size={42} />
              <h3>No tasks found</h3>
              <p>
                {tasks.length === 0
                  ? "You have no tasks yet. Click “Create New Task” to add one."
                  : "Try changing your search or filters."}
              </p>
            </div>
          ) : (
            visibleTasks.map((task) => {
              const done = task.status === "Completed";
              const busy = busyId === task.id;
              const due = getDueInfo(task);

              return (
                <div
                  className={`task-card priority-${task.priority.toLowerCase()} ${busy ? "row-busy" : ""}`}
                  key={task.id}
                >
                  <button
                    className={`task-check ${done ? "checked" : ""}`}
                    onClick={() => toggleComplete(task)}
                    disabled={busy}
                    title={done ? "Mark as pending" : "Mark as completed"}
                    aria-label={done ? "Mark as pending" : "Mark as completed"}
                  >
                    {done ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                  </button>

                  <div className="task-main">
                    <h3 className={done ? "task-done" : ""}>{task.title}</h3>

                    {task.description && <p>{task.description}</p>}

                    <div className="task-details">
                      <span className="task-assignee">
                        <span className="task-avatar">{getInitials(task.assignedTo)}</span>
                        {task.assignedTo || "Unassigned"}
                      </span>

                      <span className={`task-due ${due.className}`}>
                        <CalendarDays size={15} />
                        {due.text}
                      </span>
                    </div>
                  </div>

                  <div className="task-labels">
                    <span className={`priority ${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>

                    <span className={`status ${task.status.toLowerCase().replace(" ", "-")}`}>
                      {task.status}
                    </span>
                  </div>

                  <div className="task-actions">
                    <button
                      onClick={() => openEditModal(task)}
                      disabled={busy}
                      title="Edit task"
                      aria-label="Edit task"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="delete-action"
                      onClick={() => deleteTask(task.id)}
                      disabled={busy}
                      title="Delete task"
                      aria-label="Delete task"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {!loading && tasks.length > 0 && (
          <div className="tasks-footer">
            Showing {visibleTasks.length} of {tasks.length} tasks
          </div>
        )}
      </div>

      {/* Create / Edit Popup */}
      {showModal && (
        <div className="task-modal-overlay" onClick={closeModal}>
          <div
            className="task-modal"
            role="dialog"
            aria-label={editingTask ? "Edit task" : "Create new task"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="task-modal-header">
              <div>
                <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
                <p>Enter the task details below.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={closeModal}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Task Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter task title"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the task..."
                rows="3"
              />

              <label>Assigned To</label>
              <input
                name="assignedTo"
                value={form.assignedTo}
                onChange={handleChange}
                placeholder="Enter employee name"
              />

              <div className="task-form-row">
                <div>
                  <label>Priority</label>
                  <select name="priority" value={form.priority} onChange={handleChange}>
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

                <div>
                  <label>Status</label>
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>

              <label>Due Date</label>
              <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />

              <div className="task-modal-actions">
                <button
                  type="button"
                  className="cancel-task-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button type="submit" className="save-task-btn" disabled={saving}>
                  {saving ? "Saving..." : editingTask ? "Update Task" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;