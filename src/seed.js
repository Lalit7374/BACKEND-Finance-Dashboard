/**
 * Run once to populate the DB with demo data:
 *   node src/seed.js
 *
 * Safe to run multiple times — clears existing data first.
 */

const mongoose = require("mongoose");
const User = require("./models/User");
const Record = require("./models/Record");
const connectDB = require("./config/db");

async function seed() {
  await connectDB();

  // wipe existing data
  await User.deleteMany({});
  await Record.deleteMany({});
  console.log("Cleared existing data");

  // ── users ──────────────────────────────────────────────────────────────────
  const adminPw = await User.hashPassword("admin123");
  const analystPw = await User.hashPassword("analyst123");
  const viewerPw = await User.hashPassword("viewer123");

  const [alice, bob, carol] = await User.insertMany([
    { name: "Alice Admin",   email: "alice@demo.com", passwordHash: adminPw,   role: "admin"   },
    { name: "Bob Analyst",   email: "bob@demo.com",   passwordHash: analystPw, role: "analyst" },
    { name: "Carol Viewer",  email: "carol@demo.com", passwordHash: viewerPw,  role: "viewer"  },
  ]);
  console.log("Users seeded: alice, bob, carol");

  // ── records ────────────────────────────────────────────────────────────────
  await Record.insertMany([
    { amount: 50000, type: "income",  category: "salary",     date: "2025-02-01", notes: "Monthly salary",        createdBy: alice._id },
    { amount:  1200, type: "expense", category: "utilities",  date: "2025-02-05", notes: "Electricity bill",      createdBy: alice._id },
    { amount:  8000, type: "income",  category: "freelance",  date: "2025-03-10", notes: "Consulting project",    createdBy: alice._id },
    { amount:  3500, type: "expense", category: "rent",       date: "2025-03-01", notes: "Monthly rent",          createdBy: alice._id },
    { amount:   600, type: "expense", category: "groceries",  date: "2025-03-15", notes: "Weekly groceries",      createdBy: bob._id   },
    { amount: 12000, type: "income",  category: "freelance",  date: "2025-04-01", notes: "Website build",         createdBy: bob._id   },
    { amount:   850, type: "expense", category: "transport",  date: "2025-04-03", notes: "Fuel + maintenance",    createdBy: alice._id },
    { amount: 50000, type: "income",  category: "salary",     date: "2025-03-01", notes: "Monthly salary",        createdBy: alice._id },
  ]);
  console.log("Records seeded: 8 entries");

  console.log("\nSeed complete ✓");
  console.log("  alice@demo.com  / admin123   → admin");
  console.log("  bob@demo.com    / analyst123 → analyst");
  console.log("  carol@demo.com  / viewer123  → viewer");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
