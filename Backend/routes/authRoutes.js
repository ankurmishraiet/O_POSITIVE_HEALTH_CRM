const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  register,
  login,
  getMe,
  changePassword,
  listUsers,
  adminResetPassword,
  toggleUserActive,
} = require("../controllers/authController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Slows down password guessing
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});

const admins = ["hospital_owner", "hospital_admin"]; // super_admin is always allowed

router.post("/login", loginLimiter, login);
router.get("/me", protect, getMe);
router.put("/change-password", protect, changePassword);

router.post("/register", protect, authorize(...admins), register);
router.get("/users", protect, authorize(...admins), listUsers);
router.put("/users/:id/status", protect, authorize(...admins), toggleUserActive);
router.put("/users/:id/reset-password", protect, authorize(...admins), adminResetPassword);

module.exports = router;