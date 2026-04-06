const User = require("../models/User");

// GET /api/users
async function listUsers(req, res) {
  const users = await User.find({}).select("-passwordHash").sort({ createdAt: -1 });
  return res.json({ data: users, total: users.length });
}

// GET /api/users/:id
async function getUser(req, res) {
  const user = await User.findById(req.params.id).select("-passwordHash");
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json({ data: user });
}

// POST /api/users
async function createUser(req, res) {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) return res.status(409).json({ error: "Email already in use" });

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash, role, active: true });

  return res.status(201).json({ data: user.toSafeObject() });
}

// PATCH /api/users/:id
async function updateUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  if (String(req.params.id) === String(req.user._id) && req.body.active === false) {
    return res.status(400).json({ error: "You cannot deactivate your own account" });
  }

  if (req.body.name)   user.name   = req.body.name.trim();
  if (req.body.role)   user.role   = req.body.role;
  if (typeof req.body.active === "boolean") user.active = req.body.active;
  if (req.body.password) {
    user.passwordHash = await User.hashPassword(req.body.password);
  }

  await user.save();
  return res.json({ data: user.toSafeObject() });
}

// DELETE /api/users/:id  — soft-delete by deactivating
async function deleteUser(req, res) {
  if (String(req.params.id) === String(req.user._id)) {
    return res.status(400).json({ error: "You cannot delete your own account" });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  user.active = false;
  await user.save();
  return res.json({ message: "User deactivated successfully" });
}

module.exports = { listUsers, getUser, createUser, updateUser, deleteUser };
