const Record = require("../models/Record");

// GET /api/records
async function listRecords(req, res) {
  const { type, category, from, to, page = 1, limit = 20 } = req.query;

  const filter = { deleted: false };
  if (type)     filter.type     = type;
  if (category) filter.category = category.toLowerCase();
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to)   filter.date.$lte = to;
  }

  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip     = (pageNum - 1) * limitNum;

  const [data, total] = await Promise.all([
    Record.find(filter).sort({ date: -1 }).skip(skip).limit(limitNum).populate("createdBy", "name email"),
    Record.countDocuments(filter),
  ]);

  return res.json({
    data,
    total,
    page: pageNum,
    limit: limitNum,
    pages: Math.ceil(total / limitNum),
  });
}

// GET /api/records/:id
async function getRecord(req, res) {
  const record = await Record.findOne({ _id: req.params.id, deleted: false }).populate("createdBy", "name email");
  if (!record) return res.status(404).json({ error: "Record not found" });
  return res.json({ data: record });
}

// POST /api/records
async function createRecord(req, res) {
  const { amount, type, category, date, notes } = req.body;

  const record = await Record.create({
    amount: parseFloat(amount),
    type,
    category: category.trim().toLowerCase(),
    date,
    notes: notes ? notes.trim() : "",
    createdBy: req.user._id,
  });

  return res.status(201).json({ data: record });
}

// PATCH /api/records/:id
async function updateRecord(req, res) {
  const record = await Record.findOne({ _id: req.params.id, deleted: false });
  if (!record) return res.status(404).json({ error: "Record not found" });

  // analysts can only edit their own records
  if (req.user.role === "analyst" && String(record.createdBy) !== String(req.user._id)) {
    return res.status(403).json({ error: "You can only edit your own records" });
  }

  if (req.body.amount   !== undefined) record.amount   = parseFloat(req.body.amount);
  if (req.body.type     !== undefined) record.type     = req.body.type;
  if (req.body.category !== undefined) record.category = req.body.category.trim().toLowerCase();
  if (req.body.date     !== undefined) record.date     = req.body.date;
  if (req.body.notes    !== undefined) record.notes    = req.body.notes.trim();

  await record.save();
  return res.json({ data: record });
}

// DELETE /api/records/:id
async function deleteRecord(req, res) {
  const record = await Record.findOne({ _id: req.params.id, deleted: false });
  if (!record) return res.status(404).json({ error: "Record not found" });

  record.deleted = true;
  await record.save();
  return res.json({ message: "Record deleted successfully" });
}

module.exports = { listRecords, getRecord, createRecord, updateRecord, deleteRecord };
