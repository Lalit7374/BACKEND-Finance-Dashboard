const Record = require("../models/Record");

// GET /api/dashboard/summary
async function summary(req, res) {
  const result = await Record.aggregate([
    { $match: { deleted: false } },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ]);

  let totalIncome = 0, totalExpenses = 0, incomeCount = 0, expenseCount = 0;
  for (const r of result) {
    if (r._id === "income")  { totalIncome   = r.total; incomeCount  = r.count; }
    if (r._id === "expense") { totalExpenses = r.total; expenseCount = r.count; }
  }

  return res.json({
    data: {
      totalIncome:   round(totalIncome),
      totalExpenses: round(totalExpenses),
      netBalance:    round(totalIncome - totalExpenses),
      totalRecords:  incomeCount + expenseCount,
    },
  });
}

// GET /api/dashboard/by-category
async function byCategory(req, res) {
  const result = await Record.aggregate([
    { $match: { deleted: false } },
    {
      $group: {
        _id: { category: "$category", type: "$type" },
        total: { $sum: "$amount" },
      },
    },
    {
      $group: {
        _id: "$_id.category",
        income:  { $sum: { $cond: [{ $eq: ["$_id.type", "income"]  }, "$total", 0] } },
        expense: { $sum: { $cond: [{ $eq: ["$_id.type", "expense"] }, "$total", 0] } },
      },
    },
    {
      $project: {
        _id: 0,
        category: "$_id",
        income:  { $round: ["$income",  2] },
        expense: { $round: ["$expense", 2] },
        net:     { $round: [{ $subtract: ["$income", "$expense"] }, 2] },
      },
    },
    { $sort: { expense: -1 } },
  ]);

  return res.json({ data: result });
}

// GET /api/dashboard/monthly-trend
async function monthlyTrend(req, res) {
  const result = await Record.aggregate([
    { $match: { deleted: false } },
    {
      $group: {
        _id: { month: { $substr: ["$date", 0, 7] }, type: "$type" },
        total: { $sum: "$amount" },
      },
    },
    {
      $group: {
        _id: "$_id.month",
        income:  { $sum: { $cond: [{ $eq: ["$_id.type", "income"]  }, "$total", 0] } },
        expense: { $sum: { $cond: [{ $eq: ["$_id.type", "expense"] }, "$total", 0] } },
      },
    },
    {
      $project: {
        _id: 0,
        month:   "$_id",
        income:  { $round: ["$income",  2] },
        expense: { $round: ["$expense", 2] },
        net:     { $round: [{ $subtract: ["$income", "$expense"] }, 2] },
      },
    },
    { $sort: { month: 1 } },
  ]);

  return res.json({ data: result });
}

// GET /api/dashboard/recent
async function recent(req, res) {
  const limit = Math.min(50, parseInt(req.query.limit) || 5);
  const data = await Record.find({ deleted: false })
    .sort({ date: -1 })
    .limit(limit)
    .populate("createdBy", "name email");

  return res.json({ data });
}

function round(n) {
  return Math.round(n * 100) / 100;
}

module.exports = { summary, byCategory, monthlyTrend, recent };
