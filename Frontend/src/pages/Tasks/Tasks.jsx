
import React, { useState } from "react";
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
} from "lucide-react";

import "./Tasks.css";

const initialTasks = [
  {
    id: 1,
    title: "Review patient medical records",
    description: "Review and verify medical history before consultation.",
    assignedTo: "Dr. Sharma",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-12-03",
  },
  {
    id: 2,
    title: "Update appointment schedule",
    description: "Update the appointment calendar for next week.",
    assignedTo: "Admin Team",
    priority: "Medium",
    status: "Pending",
    dueDate: "2026-12-04",
  },
  {
    id: 3,
    title: "Upload laboratory reports",
    description: "Upload pending laboratory reports to patient records.",
    assignedTo: "Nurse Priya",
    priority: "High",
    status: "Completed",
    dueDate: "2026-11-30",
  },
  {
    id: 4,
    title: "Check inventory supplies",
    description: "Verify availability of essential medical supplies.",
    assignedTo: "Rahul",
    priority: "Low",
    status: "Pending",
    dueDate: "2026-12-06",
  },
];

const Tasks = () => {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const emptyForm = {
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    status: "Pending",
    dueDate: "",
  };

  const [form, setForm] = useState(emptyForm);

  const total = tasks.length;
  const pending = tasks.filter(t => t.status === "Pending").length;
  const progress = tasks.filter(t => t.status === "In Progress").length;
  const completed = tasks.filter(t => t.status === "Completed").length;

  const filteredTasks = tasks.filter(task => {
    const matchesFilter =
      activeFilter === "All" || task.status === activeFilter;

    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.assignedTo.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const openAddModal = () => {
    setEditingTask(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = task => {
    setEditingTask(task);
    setForm({ ...task });
    setShowModal(true);
  };

  const handleChange = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = e => {
    e.preventDefault();

    if (!form.title.trim()) return;

    if (editingTask) {
      setTasks(prev =>
        prev.map(task =>
          task.id === editingTask.id
            ? { ...form, id: editingTask.id }
            : task
        )
      );
    } else {
      setTasks(prev => [
        ...prev,
        { ...form, id: Date.now() },
      ]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingTask(null);
  };

  const deleteTask = id => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setTasks(prev => prev.filter(task => task.id !== id));
    }
  };

  const toggleComplete = task => {
    setTasks(prev =>
      prev.map(t =>
        t.id === task.id
          ? {
              ...t,
              status:
                t.status === "Completed"
                  ? "Pending"
                  : "Completed",
            }
          : t
      )
    );
  };

  const stats = [
    {
      title: "Total Tasks",
      count: total,
      icon: <ListTodo />,
      className: "total",
    },
    {
      title: "Pending",
      count: pending,
      icon: <Clock />,
      className: "pending",
    },
    {
      title: "In Progress",
      count: progress,
      icon: <AlertCircle />,
      className: "progress",
    },
    {
      title: "Completed",
      count: completed,
      icon: <CheckCircle2 />,
      className: "completed",
    },
  ];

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

      {/* Statistics */}
      <div className="task-stats">
        {stats.map((stat, index) => (
          <div className="task-stat-card" key={index}>
            <div className={`task-stat-icon ${stat.className}`}>
              {stat.icon}
            </div>

            <div>
              <p>{stat.title}</p>
              <h2>{stat.count}</h2>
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
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="task-filters">
          {["All", "Pending", "In Progress", "Completed"].map(filter => (
            <button
              key={filter}
              className={activeFilter === filter ? "active" : ""}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="task-list">

          {filteredTasks.length === 0 ? (
            <div className="empty-tasks">
              <ListTodo size={42} />
              <h3>No tasks found</h3>
              <p>Create a new task or change your search filters.</p>
            </div>
          ) : (
            filteredTasks.map(task => (
              <div className="task-card" key={task.id}>

                <button
                  className={`task-check ${
                    task.status === "Completed" ? "checked" : ""
                  }`}
                  onClick={() => toggleComplete(task)}
                  title="Toggle completion"
                >
                  {task.status === "Completed" ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    <Circle size={22} />
                  )}
                </button>

                <div className="task-main">
                  <h3 className={
                    task.status === "Completed" ? "task-done" : ""
                  }>
                    {task.title}
                  </h3>

                  <p>{task.description}</p>

                  <div className="task-details">
                    <span>
                      Assigned: <strong>{task.assignedTo}</strong>
                    </span>

                    <span>
                      <CalendarDays size={15} />
                      {task.dueDate || "No due date"}
                    </span>
                  </div>
                </div>

                <div className="task-labels">
                  <span className={`priority ${task.priority.toLowerCase()}`}>
                    {task.priority}
                  </span>

                  <span
                    className={`status ${task.status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {task.status}
                  </span>
                </div>

                <div className="task-actions">
                  <button
                    onClick={() => openEditModal(task)}
                    title="Edit task"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    className="delete-action"
                    onClick={() => deleteTask(task.id)}
                    title="Delete task"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

              </div>
            ))
          )}

        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="task-modal-overlay">
          <div className="task-modal">

            <div className="task-modal-header">
              <div>
                <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
                <p>Enter the task details below.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setShowModal(false)}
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
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

                <div>
                  <label>Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>

              <label>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
              />

              <div className="task-modal-actions">
                <button
                  type="button"
                  className="cancel-task-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="save-task-btn">
                  {editingTask ? "Update Task" : "Create Task"}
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
