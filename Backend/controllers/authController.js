const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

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
  specialty: user.specialty,
  department: user.department,
  hospital: user.hospital,
});

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, specialty, department, hospital } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error("Email already registered");
  }

  const user = await User.create({ name, email, password, specialty, department, hospital });
  res.status(201).json({ ...userResponse(user), token: generateToken(user._id) });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.json({ ...userResponse(user), token: generateToken(user._id) });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json(userResponse(req.user));
});

module.exports = { register, login, getMe };
