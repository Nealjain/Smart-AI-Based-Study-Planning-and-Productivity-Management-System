const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:        { type: String, required: true },
  priority:    { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
  weeklyHours: { type: String },
  difficulty:  { type: String },
  topics:      { type: String },
  progress:    { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
