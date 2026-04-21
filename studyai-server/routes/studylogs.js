const router  = require('express').Router();
const auth    = require('../middleware/auth');
const StudyLog = require('../models/StudyLog');
const Subject  = require('../models/Subject');

// GET /api/studylogs — get all logs for this user (newest first)
router.get('/', auth, async (req, res) => {
  try {
    const logs = await StudyLog.find({ userId: req.userId }).sort({ studiedOn: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/studylogs — log a new study session
router.post('/', auth, async (req, res) => {
  try {
    const { subject, topic, duration, notes, isExtra, studiedOn } = req.body;
    if (!subject || !topic) return res.status(400).json({ error: 'Subject and topic are required' });

    const log = await StudyLog.create({
      userId: req.userId,
      subject,
      topic,
      duration: duration || '1 hr',
      notes:    notes    || '',
      isExtra:  isExtra  || false,
      studiedOn: studiedOn ? new Date(studiedOn) : new Date(),
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/studylogs/:id — remove a log entry
router.delete('/:id', auth, async (req, res) => {
  try {
    await StudyLog.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
