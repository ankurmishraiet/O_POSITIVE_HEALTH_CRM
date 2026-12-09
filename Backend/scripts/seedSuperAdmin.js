require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");

(async () => {
  await connectDB();

  const exists = await User.findOne({ email: "admin@medicore.ai" });
  if (exists) {
    console.log("Super admin already exists");
  } else {
    await User.create({
      name: "Super Admin",
      email: "admin@medicore.ai",
      password: "ChangeMe@123",
      role: "super_admin",
    });
    console.log("Super admin created: admin@medicore.ai / ChangeMe@123");
  }
  process.exit(0);
})();