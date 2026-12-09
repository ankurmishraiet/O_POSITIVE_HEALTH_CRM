const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const { ROLES } = User;

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// Send user details without the password
const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  specialty: user.specialty,
  department: user.department,
  hospital: user.hospital,
  branch: user.branch,
  mustChangePassword: user.mustChangePassword,
});

// Roles each admin type is allowed to create
const CREATABLE = {
  super_admin: ROLES, // everything
  hospital_owner: ROLES.filter((r) => r !== "super_admin"),
  hospital_admin: ROLES.filter((r) => !["super_admin", "hospital_owner"].includes(r)),
};

// Can this admin manage this target user?
const canManage = (admin, target) => {
  if (admin.role === "super_admin") return true;
  if (target.role === "super_admin") return false;
  if (admin.role === "hospital_admin" && target.role === "hospital_owner") return false;
  return target.hospital === admin.hospital;
};

// POST /api/auth/register  (admin creates a user with a temporary password)
const register = asyncHandler(async (req, res) => {
  const { name, password, role, specialty, department, hospital, branch } = req.body;
  const email = (req.body.email || "").toLowerCase().trim();

  if (!name || !email || !password || !role) {
    res.status(400);
    throw new Error("Name, email, password and role are required");
  }

  if (password.length < 8) {
    res.status(400);
    throw new Error("Password must be at least 8 characters");
  }

  if (!ROLES.includes(role)) {
    res.status(400);
    throw new Error("Invalid role");
  }

  if (!CREATABLE[req.user.role]?.includes(role)) {
    res.status(403);
    throw new Error("You are not allowed to create a user with this role");
  }

  if (await User.findOne({ email })) {
    res.status(400);
    throw new Error("Email already registered");
  }

  const user = await User.create({
    name: name.trim(),
    email,
    password, // hashed by the pre-save hook
    role,
    specialty,
    department,
    // Owners/admins can only create users inside their own hospital
    hospital: req.user.role === "super_admin" ? hospital : req.user.hospital,
    branch,
    mustChangePassword: true, // user must choose their own password on first login
  });

  res.status(201).json(userResponse(user)); // never returns the password
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const email = (req.body.email || "").toLowerCase().trim();
  const { password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error("Your account is disabled. Contact your admin.");
  }

  res.json({ ...userResponse(user), token: generateToken(user._id) });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json(userResponse(req.user));
});

// PUT /api/auth/change-password  (any logged in user)
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!newPassword || newPassword.length < 8) {
    res.status(400);
    throw new Error("New password must be at least 8 characters");
  }

  const user = await User.findById(req.user._id); // req.user has no password, so load again

  // 400 (not 401) so the frontend does not think the session expired
  if (!(await user.matchPassword(currentPassword))) {
    res.status(400);
    throw new Error("Current password is incorrect");
  }

  if (currentPassword === newPassword) {
    res.status(400);
    throw new Error("New password must be different from the current one");
  }

  user.password = newPassword;
  user.mustChangePassword = false;
  await user.save();

  // Old tokens are now invalid, so send a fresh one
  res.json({ message: "Password changed successfully", token: generateToken(user._id) });
});

// GET /api/auth/users  (admin: list users)
const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role !== "super_admin") {
    filter.hospital = req.user.hospital;
    filter.role = { $ne: "super_admin" };
  }
  const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
  res.json(users);
});

// PUT /api/auth/users/:id/reset-password  (admin sets a new temporary password)
const adminResetPassword = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) {
    res.status(404);
    throw new Error("User not found");
  }

  if (!canManage(req.user, target)) {
    res.status(403);
    throw new Error("You cannot reset this user's password");
  }

  // Use the password the admin typed, or generate a temporary one
  const tempPassword =
    req.body.newPassword ||
    Math.random().toString(36).slice(-6) + "A1" + Math.floor(Math.random() * 90 + 10);

  if (tempPassword.length < 8) {
    res.status(400);
    throw new Error("Password must be at least 8 characters");
  }

  target.password = tempPassword;
  target.mustChangePassword = true;
  await target.save();

  res.json({ message: "Password reset", tempPassword }); // shown once only
});

// PUT /api/auth/users/:id/status  (enable / disable a user)
const toggleUserActive = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) {
    res.status(404);
    throw new Error("User not found");
  }

  if (String(target._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot disable your own account");
  }

  if (!canManage(req.user, target)) {
    res.status(403);
    throw new Error("You cannot change this user");
  }

  target.isActive = !target.isActive;
  await target.save();

  res.json({ _id: target._id, isActive: target.isActive });
});

module.exports = {
  register,
  login,
  getMe,
  changePassword,
  listUsers,
  adminResetPassword,
  toggleUserActive,
};