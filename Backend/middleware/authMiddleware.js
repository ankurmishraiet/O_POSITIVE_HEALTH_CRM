const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// Checks the token and attaches the logged in user to req.user
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Not authorized, token missing");
  }

  const token = header.split(" ")[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    res.status(401);
    throw new Error("Not authorized, token invalid");
  }

  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    res.status(401);
    throw new Error("User no longer exists");
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error("Your account is disabled. Contact your admin.");
  }

  // Token issued before the last password change is no longer valid
  if (user.passwordChangedAt && decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
    res.status(401);
    throw new Error("Password was changed recently, please log in again");
  }

  req.user = user;
  next();
});

// Allows only the listed roles. super_admin is always allowed.
const authorize = (...roles) => (req, res, next) => {
  if (req.user.role === "super_admin" || roles.includes(req.user.role)) return next();
  res.status(403);
  next(new Error("You do not have permission to access this"));
};

module.exports = { protect, authorize };