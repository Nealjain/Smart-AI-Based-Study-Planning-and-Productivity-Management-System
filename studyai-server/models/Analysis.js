const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text:     { type: String, required: true },
  overallPct: { type: Number },
  done:     { type: Number },
  total:    { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);
