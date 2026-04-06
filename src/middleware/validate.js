// Thin validation helpers — keeps controllers clean.

const VALID_TYPES = ["income", "expense"];
const VALID_ROLES = ["viewer", "analyst", "admin"];

function validateRecord(body, requireAll = true) {
  const errors = [];

  if (requireAll || body.amount !== undefined) {
    const amount = parseFloat(body.amount);
    if (isNaN(amount) || amount <= 0) {
      errors.push("amount must be a positive number");
    }
  }

  if (requireAll || body.type !== undefined) {
    if (!VALID_TYPES.includes(body.type)) {
      errors.push(`type must be one of: ${VALID_TYPES.join(", ")}`);
    }
  }

  if (requireAll || body.category !== undefined) {
    if (!body.category || typeof body.category !== "string" || body.category.trim() === "") {
      errors.push("category is required and must be a non-empty string");
    }
  }

  if (requireAll || body.date !== undefined) {
    if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
      errors.push("date must be in YYYY-MM-DD format");
    }
  }

  return errors;
}

function validateUser(body, requireAll = true) {
  const errors = [];

  if (requireAll || body.name !== undefined) {
    if (!body.name || body.name.trim().length < 2) {
      errors.push("name must be at least 2 characters");
    }
  }

  if (requireAll || body.email !== undefined) {
    if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      errors.push("email must be a valid email address");
    }
  }

  if (requireAll || body.password !== undefined) {
    if (!body.password || body.password.length < 6) {
      errors.push("password must be at least 6 characters");
    }
  }

  if (requireAll || body.role !== undefined) {
    if (!VALID_ROLES.includes(body.role)) {
      errors.push(`role must be one of: ${VALID_ROLES.join(", ")}`);
    }
  }

  return errors;
}

// Middleware factory — validates req.body and replies 400 if issues found
function validate(schema, requireAll = true) {
  return (req, res, next) => {
    let errors = [];

    if (schema === "record") errors = validateRecord(req.body, requireAll);
    else if (schema === "user") errors = validateUser(req.body, requireAll);

    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", details: errors });
    }
    next();
  };
}

module.exports = { validate, VALID_TYPES, VALID_ROLES };
