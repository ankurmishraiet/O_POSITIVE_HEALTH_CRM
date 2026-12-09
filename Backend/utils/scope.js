// Returns a MongoDB filter that limits records by the logged-in user's role.
// Usage in a controller:  Patient.find({ ...scope(req) })
module.exports = (req) => {
  const u = req.user;
  if (u.role === "super_admin") return {}; // sees everything
  if (["hospital_owner", "hospital_admin"].includes(u.role)) return { hospital: u.hospital };
  if (u.role === "patient") return { patient: u._id }; // only own records
  return { hospital: u.hospital, branch: u.branch }; // branch-level staff
};