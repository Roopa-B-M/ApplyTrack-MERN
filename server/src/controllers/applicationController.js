const mongoose = require('mongoose');
const JobApplication = require('../models/JobApplication');
const { STATUSES } = JobApplication;
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const FIELDS = ['company', 'role', 'location', 'jobType', 'applicationDate', 'package', 'jobUrl', 'status', 'followUpDate', 'notes'];

// Only allow known fields (prevents mass assignment) and turn empty dates into null.
const pickFields = (body = {}) => {
  const data = {};
  FIELDS.forEach((f) => { if (body[f] !== undefined) data[f] = body[f]; });
  if (data.followUpDate === '') data.followUpDate = null;
  return data;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findOrFail = async (id, userId) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid application ID', 400);
  // Scoped by owner: another user's record matches nothing and reads as 404.
  const doc = await JobApplication.findOne({ _id: id, user: userId });
  if (!doc) throw new AppError('Application not found', 404);
  return doc;
};

exports.getApplications = asyncHandler(async (req, res) => {
  const { search, status, jobType } = req.query;
  const filter = { user: req.user.id };
  if (search && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i'); // partial, case-insensitive
    filter.$or = [{ company: rx }, { role: rx }];
  }
  if (status) filter.status = status;
  if (jobType) filter.jobType = jobType;
  const data = await JobApplication.find(filter).sort({ applicationDate: -1, createdAt: -1 });
  res.json({ success: true, count: data.length, data });
});

exports.getApplication = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await findOrFail(req.params.id, req.user.id) });
});

exports.createApplication = asyncHandler(async (req, res) => {
  // Owner comes only from the verified token, never from the body (`user` is not whitelisted).
  const data = await JobApplication.create({ ...pickFields(req.body), user: req.user.id });
  res.status(201).json({ success: true, message: 'Application added', data });
});

exports.updateApplication = asyncHandler(async (req, res) => {
  const doc = await findOrFail(req.params.id, req.user.id);
  doc.set(pickFields(req.body));
  await doc.save(); // save() runs full schema validation
  res.json({ success: true, message: 'Application updated', data: doc });
});

exports.deleteApplication = asyncHandler(async (req, res) => {
  const doc = await findOrFail(req.params.id, req.user.id);
  await doc.deleteOne();
  res.json({ success: true, message: 'Application deleted', data: { _id: doc._id } });
});

// Uses a MongoDB aggregation to count documents per status.
exports.getStats = asyncHandler(async (req, res) => {
  const grouped = await JobApplication.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  grouped.forEach((g) => { byStatus[g._id] = g.count; });
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const active = byStatus.Applied + byStatus.Assessment + byStatus.Interview + byStatus['On Hold'];
  res.json({
    success: true,
    data: { total, active, interviews: byStatus.Interview, selected: byStatus.Selected, rejected: byStatus.Rejected, byStatus },
  });
});
