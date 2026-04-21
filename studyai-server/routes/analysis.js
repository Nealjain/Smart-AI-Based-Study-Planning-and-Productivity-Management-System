const router   = require('express').Router();
const Groq     = require('groq-sdk');
const auth     = require('../middleware/auth');
const User     = require('../models/User');
const Subject  = require('../models/Subject');
const Session  = require('../models/Session');
const Analysis = require('../models/Analysis');

// Lazy Groq init — reads key only after dotenv has loaded
let groqClient = null;
function getGroq() {
  if (!groqClient) groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return groqClient;
}

// Shared helper — fetches all user data in ONE parallel DB call
// Used by both /groq and /schedule-suggestion so we never duplicate queries
async function getUserContext(userId) {
  const [user, subjects, sessions] = await Promise.all([
    User.findById(userId).select('-password'),
    Subject.find({ userId }),
    Session.find({ userId }),
  ]);

  const done       = sessions.filter(s => s.status === 'done').length;
  const total      = sessions.length;
  const overallPct = total ? Math.round((done / total) * 100) : 0;
  const daysLeft   = user.targetDate
    ? Math.max(0, Math.ceil((new Date(user.targetDate) - new Date()) / 86400000))
    : null;

  const subjectStats = subjects.map(sub => {
    const subSessions = sessions.filter(s => s.subjectName === sub.name);
    const subDone     = subSessions.filter(s => s.status === 'done').length;
    const pct         = subSessions.length ? Math.round((subDone / subSessions.length) * 100) : 0;
    return `${sub.name}: ${pct}% done (priority: ${sub.priority}, difficulty: ${sub.difficulty || 'N/A'}, weekly hours: ${sub.weeklyHours || 'N/A'})`;
  });

  return { user, subjects, sessions, done, total, overallPct, daysLeft, subjectStats };
}

// POST /api/analysis/groq — generate analysis and save to DB
router.post('/groq', auth, async (req, res) => {
  try {
    const { user, done, total, overallPct, daysLeft, subjectStats } = await getUserContext(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const prompt = `You are a study coach AI. Write a short, friendly analysis (4-6 sentences) for this student. Be specific, mention their subjects and progress. Give practical advice.

Student: ${user.firstName} ${user.lastName}
Goal: ${user.goal || 'Not specified'}
Education Level: ${user.level || 'Not specified'}
Study Hours Per Day: ${user.hoursPerDay || 'Not specified'}
Days Remaining Until Target: ${daysLeft !== null ? daysLeft : 'Unknown'}
Overall Progress: ${overallPct}% (${done} of ${total} sessions completed)

Subject Performance:
${subjectStats.join('\n')}

Write a plain paragraph of advice. No bullet points, no JSON, no headers. Just natural text.`;

    const completion = await getGroq().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 300,
    });

    const analysisText = completion.choices[0]?.message?.content?.trim() || '';

    // Save to DB
    await Analysis.create({ userId: req.userId, text: analysisText, overallPct, done, total });

    res.json({ analysis: analysisText, overallPct, done, total, daysLeft });
  } catch (err) {
    console.error('Groq error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analysis/history — last 10 saved analyses
router.get('/history', auth, async (req, res) => {
  try {
    const history = await Analysis.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/analysis/schedule-suggestion — advice on changing schedule, NOT saved to DB
router.post('/schedule-suggestion', auth, async (req, res) => {
  try {
    const { user, done, total, overallPct, daysLeft, subjectStats } = await getUserContext(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const prompt = `You are a study planning expert. A student needs specific advice on how to change their weekly study schedule to reach their goal on time.

Student: ${user.firstName} ${user.lastName}
Goal: ${user.goal || 'Not specified'}
Days Remaining: ${daysLeft !== null ? daysLeft : 'Unknown'}
Current Study Days: ${(user.studyDays || []).join(', ')}
Session Length: ${user.sessionLen || 'Not specified'}
Study Time: ${user.studyTime || 'Not specified'}
Overall Progress: ${overallPct}% (${done} of ${total} sessions done)

Subject Performance:
${subjectStats.join('\n')}

Give 4-5 specific, practical suggestions on how this student should change their schedule to reach their goal.
Focus on: which subjects need more sessions, which days to add, session length changes, priority adjustments.
Write as short numbered points. Be direct and specific. No fluff.`;

    const completion = await getGroq().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 400,
    });

    const suggestion = completion.choices[0]?.message?.content?.trim() || '';
    res.json({ suggestion }); // NOT saved to DB
  } catch (err) {
    console.error('Schedule suggestion error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
