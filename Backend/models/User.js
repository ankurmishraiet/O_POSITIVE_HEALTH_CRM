const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const ROLES = [
  "super_admin",
  "hospital_owner",
  "hospital_admin",
  "branch_manager",
  "sales_manager",
  "team_leader",
  "counsellor",
  "receptionist",
  "doctor",
  "marketing_executive",
  "tpa_executive",
  "accountant",
  "bd_executive",
  "patient",
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"] },
    email: { type: String, required: [true, "Email is required"], unique: true, lowercase: true },
    password: { type: String, required: [true, "Password is required"], minlength: 6 },
    role: { type: String, enum: ROLES, default: "doctor" }, // existing users stay doctors
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
    passwordChangedAt: Date,
    specialty: { type: String, default: "" },
    department: { type: String, default: "" },
    hospital: { type: String, default: "" },
    branch: { type: String, default: "" },
  },
  { timestamps: true }
);

// Hash the password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  // 1 second buffer so the new token issued right after is still valid
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
  next();
});

// Compare typed password with the saved hash
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
module.exports.ROLES = ROLES;