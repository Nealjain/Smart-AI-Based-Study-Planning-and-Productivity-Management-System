const router = require('express').Router();
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');

// Get all subjects for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const subjects = await Subject.find({ userId: req.userId });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a subject
router.post('/', auth, async (req, res) => {
  try {
    const subject = await Subject.create({ ...req.body, userId: req.userId });
    res.status(201).json(subject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a subject
router.put('/:id', auth, async (req, res) => {
  try {
    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    res.json(subject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a subject
router.delete('/:id', auth, async (req, res) => {
  try {
    await Subject.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
