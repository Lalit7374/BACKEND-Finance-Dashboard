require("dotenv").config();
const express  = require("express");
const path     = require("path");
const connectDB = require("./config/db");

const authRoutes      = require("./routes/auth");
const userRoutes      = require("./routes/users");
const recordRoutes    = require("./routes/records");
const dashboardRoutes = require("./routes/dashboard");
const docsRoute       = require("./routes/docs");

const app = express();

app.use(express.json());

// static files (API docs page)
app.use(express.static(path.join(__dirname, "../public")));

// ── health check ──────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Finance API is running" });
});

// ── routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth",      authRoutes);
app.use("/api/users",     userRoutes);
app.use("/api/records",   recordRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/docs",          docsRoute);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ── global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong", message: err.message });
});

// ── start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\nServer running → http://localhost:${PORT}`);
    console.log(`API Docs      → http://localhost:${PORT}/docs`);
    console.log(`\nSeed demo data: npm run seed\n`);
  });
});
