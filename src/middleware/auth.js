const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "finance_dev_secret_change_in_prod";

// ─── verify JWT ───────────────────────────────────────────────────────────────

async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or malformed token" });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.id);

    if (!user) return res.status(401).json({ error: "User no longer exists" });
    if (!user.active) return res.status(403).json({ error: "Account has been deactivated" });

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalid or expired" });
  }
}

// ─── role gates ───────────────────────────────────────────────────────────────

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role(s): ${roles.join(", ")}`,
      });
    }
    next();
  };
}

const adminOnly      = requireRole("admin");
const analystOrAbove = requireRole("analyst", "admin");
const anyRole        = requireRole("viewer", "analyst", "admin");

module.exports = { authenticate, requireRole, adminOnly, analystOrAbove, anyRole, JWT_SECRET };
