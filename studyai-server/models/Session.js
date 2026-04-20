const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  subjectName: { type: String },
  day:       { type: String },
  date:      { type: Date },
  startTime: { type: String },
  endTime:   { type: String },
  duration:  { type: String },
  topic:     { type: String },
  priority:  { type: String },
  status:    { type: String, enum: ['pending', 'done'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);
