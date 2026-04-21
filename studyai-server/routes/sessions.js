const router = require('express').Router();
const Session = require('../models/Session');
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');

// Generate sessions from subjects
router.post('/generate', auth, async (req, res) => {
  try {
    const { studyDays } = req.body;
    const userId = req.userId;

    const subjects = await Subject.find({ userId });
    if (!subjects.length) return res.status(400).json({ error: 'No subjects found' });

    // Clear old sessions for this user
    await Session.deleteMany({ userId });

    const days  = studyDays && studyDays.length ? studyDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const times = ['8:00 AM', '9:10 AM', '2:00 PM', '4:00 PM'];
    const sessions = [];
    let slotIdx = 0; // global slot counter across all subjects

    subjects.forEach(subject => {
      // Number of sessions based on priority
      const count = subject.priority === 'High' ? 4 : subject.priority === 'Medium' ? 3 : 2;

      // Parse topics — fallback to subject name if none provided
      const topicList = subject.topics
        ? subject.topics.split(',').map(t => t.trim()).filter(Boolean)
        : [subject.name];

      for (let i = 0; i < count; i++) {
        sessions.push({
          userId,
          subjectId:   subject._id,
          subjectName: subject.name,
          day:         days[slotIdx % days.length],
          startTime:   times[slotIdx % times.length],
          duration:    '1 hr',
          topic:       topicList[i % topicList.length],  // cycle through topics
          priority:    subject.priority,
          status:      'pending',
        });
        slotIdx++;
      }
    });

    const saved = await Session.insertMany(sessions);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all sessions for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.userId });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle session done/pending
router.put('/:id/toggle', auth, async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.userId });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    session.status = session.status === 'done' ? 'pending' : 'done';
    await session.save();
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
