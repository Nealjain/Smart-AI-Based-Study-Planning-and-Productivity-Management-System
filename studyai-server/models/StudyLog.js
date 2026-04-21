const mongoose = require('mongoose');

// Stores what the user actually studied each day
// including extra sessions they did on their own
const studyLogSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject:     { type: String, required: true },   // e.g. "Mathematics"
  topic:       { type: String, required: true },   // e.g. "Integration by parts"
  duration:    { type: String, default: '1 hr' },  // how long they studied
  notes:       { type: String, default: '' },      // optional notes
  isExtra:     { type: Boolean, default: false },  // true = studied beyond the plan
  studiedOn:   { type: Date, default: Date.now },  // when they studied
}, { timestamps: true });

module.exports = mongoose.model('StudyLog', studyLogSchema);
