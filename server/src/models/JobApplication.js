const mongoose = require('mongoose');

const JOB_TYPES = ['Full-time', 'Internship', 'Part-time', 'Contract', 'Other'];
const STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'On Hold'];

const jobApplicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'User is required'] },
    company: { type: String, required: [true, 'Company name is required'], trim: true, maxlength: [100, 'Company name must be 100 characters or fewer'] },
    role: { type: String, required: [true, 'Job role is required'], trim: true, maxlength: [100, 'Job role must be 100 characters or fewer'] },
    location: { type: String, trim: true, maxlength: [100, 'Location must be 100 characters or fewer'], default: '' },
    jobType: { type: String, enum: { values: JOB_TYPES, message: 'Job type must be one of: ' + JOB_TYPES.join(', ') }, default: 'Full-time' },
    applicationDate: { type: Date, required: [true, 'Application date is required'] },
    package: { type: String, trim: true, maxlength: [50, 'Package must be 50 characters or fewer'], default: '' },
    jobUrl: {
      type: String, trim: true, default: '', maxlength: [500, 'URL must be 500 characters or fewer'],
      validate: { validator: (v) => !v || /^https?:\/\/\S+$/i.test(v), message: 'Job URL must start with http:// or https://' },
    },
    status: { type: String, enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') }, default: 'Applied' },
    followUpDate: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: [1000, 'Notes must be 1000 characters or fewer'], default: '' },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ applicationDate: -1 });

module.exports = mongoose.model('JobApplication', jobApplicationSchema);
module.exports.JOB_TYPES = JOB_TYPES;
module.exports.STATUSES = STATUSES;
