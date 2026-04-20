const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstName:     { type: String, required: true, trim: true },
  lastName:      { type: String, required: true, trim: true },
  email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:      { type: String, required: true },
  goal:          { type: String, default: '' },
  level:         { type: String, default: '' },
  hoursPerDay:   { type: String, default: '' },
  startDate:     { type: Date },
  targetDate:    { type: Date },
  notes:         { type: String, default: '' },
  studyTime:     { type: String, default: 'Morning' },
  studyDays:     { type: [String], default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  sessionLen:    { type: String, default: '1 hour' },
  breakLen:      { type: String, default: '10 minutes' },
  learningStyle: { type: String, default: 'Mixed' },
  profileComplete: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
