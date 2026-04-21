const router = require('express').Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get current user profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile (Step 1 data)
router.put('/profile', auth, async (req, res) => {
  try {
    const { goal, level, hoursPerDay, startDate, targetDate, notes } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { goal, level, hoursPerDay, startDate, targetDate, notes, profileComplete: true },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update schedule preferences (Step 3 data)
router.put('/schedule', auth, async (req, res) => {
  try {
    const { studyTime, studyDays, sessionLen, breakLen, learningStyle } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { studyTime, studyDays, sessionLen, breakLen, learningStyle },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reset user — delete all subjects and sessions so they can redo setup
router.delete('/reset', auth, async (req, res) => {
  try {
    const Subject = require('../models/Subject');
    const Session = require('../models/Session');
    await Subject.deleteMany({ userId: req.userId });
    await Session.deleteMany({ userId: req.userId });
    await require('../models/User').findByIdAndUpdate(req.userId, { profileComplete: false });
    res.json({ message: 'Reset complete' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
