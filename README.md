# StudyAI — Smart AI-Based Study Planning and Productivity Management System

Full-stack web application. React frontend + Node.js/Express backend + MongoDB Atlas + Groq AI.

---

## How to Run

Open two terminals:

```bash
# Terminal 1 — Backend
cd studyai-server
npm install
npm run dev
# Runs on http://localhost:3001

# Terminal 2 — Frontend
cd studyai-client
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Environment Variables

`studyai-server/.env`:
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/studyai
PORT=3001
JWT_SECRET=your_secret_key
GROQ_API_KEY=gsk_your_groq_key
```

---

## Project Structure

```
project/
├── studyai-client/          React + Vite frontend
│   └── src/
│       ├── api.js           All axios AJAX calls
│       ├── App.jsx          Routes + protected route guard
│       ├── index.css        All CSS styles
│       ├── components/
│       │   ├── Header.jsx         Navbar
│       │   └── StepsIndicator.jsx Step 1/2/3 bar
│       └── pages/
│           ├── Home.jsx           Landing page
│           ├── Login.jsx          Login form
│           ├── Register.jsx       Register form
│           ├── Step1.jsx          Study profile setup
│           ├── Step2.jsx          Add subjects
│           ├── Step3.jsx          Schedule preferences + generate
│           ├── Dashboard.jsx      Main dashboard
│           ├── Schedule.jsx       Calendar + AI schedule advice
│           ├── EditSchedule.jsx   Change schedule + regenerate
│           └── Analysis.jsx       Groq AI analysis + history
│
└── studyai-server/          Node.js + Express backend
    ├── index.js             App entry — connects MongoDB, registers routes
    ├── .env                 Secret keys
    ├── middleware/
    │   └── auth.js          JWT verification — protects all private routes
    ├── models/
    │   ├── User.js          User schema
    │   ├── Subject.js       Subject schema
    │   ├── Session.js       Session schema
    │   ├── Analysis.js      Saved AI analysis schema
    │   └── StudyLog.js      Study log schema
    └── routes/
        ├── auth.js          Register + Login
        ├── users.js         Profile, schedule prefs, reset
        ├── subjects.js      CRUD subjects
        ├── sessions.js      Generate + toggle sessions
        ├── analysis.js      Groq AI analysis + schedule suggestion
        └── studylogs.js     Log what was studied
```

---

## Code Explanation — File by File

---

### studyai-server/index.js

Entry point for the backend.

```js
const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
require('dotenv').config();  // loads .env file

const app = express();
app.use(cors());             // allows React (port 5173) to call Express (port 3001)
app.use(express.json());     // parses JSON request bodies

// Register all route files
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/users',     require('./routes/users'));
app.use('/api/subjects',  require('./routes/subjects'));
app.use('/api/sessions',  require('./routes/sessions'));
app.use('/api/analysis',  require('./routes/analysis'));
app.use('/api/studylogs', require('./routes/studylogs'));

// Connect to MongoDB Atlas then start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT));
```

---

### studyai-server/middleware/auth.js

JWT middleware. Every protected route calls this first.

```js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]; // "Bearer <token>"
  if (!token) return res.status(401).json({ error: 'No token' });

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.userId = decoded.id;  // attach userId to request
  next();                   // continue to route handler
};
```

---

### studyai-server/models/User.js

Mongoose schema for users. Stores everything about the user.

```js
const userSchema = new mongoose.Schema({
  firstName, lastName, email, password,  // auth fields
  goal, level, hoursPerDay,              // Step 1 — study profile
  startDate, targetDate, notes,
  studyTime, studyDays, sessionLen,      // Step 3 — schedule preferences
  breakLen, learningStyle,
  profileComplete,                       // true after Step 1 is saved
});
```

---

### studyai-server/models/Subject.js

One document per subject per user.

```js
const subjectSchema = new mongoose.Schema({
  userId,       // links to User
  name,         // e.g. "Mathematics"
  priority,     // High / Medium / Low
  weeklyHours,  // e.g. "6 - 8 hrs/week"
  difficulty,   // Easy / Moderate / Hard / Very Hard
  topics,       // comma-separated string e.g. "Calculus, Algebra"
  progress,     // 0-100 number
});
```

---

### studyai-server/models/Session.js

One document per generated study session.

```js
const sessionSchema = new mongoose.Schema({
  userId, subjectId, subjectName,
  day,        // "Mon", "Tue" etc.
  startTime,  // "8:00 AM"
  duration,   // "1 hr"
  topic,      // specific topic from subject's topics list
  priority,   // copied from subject
  status,     // "pending" or "done"
});
```

---

### studyai-server/routes/auth.js

Handles register and login.

**Register** — hashes password with bcrypt, creates user, returns JWT:
```js
router.post('/register', async (req, res) => {
  const hashed = await bcrypt.hash(password, 10);
  const user   = await User.create({ firstName, lastName, email, password: hashed });
  const token  = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, userId: user._id, firstName: user.firstName });
});
```

**Login** — finds user, compares password, returns JWT:
```js
router.post('/login', async (req, res) => {
  const user  = await User.findOne({ email });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, profileComplete: user.profileComplete });
});
```

---

### studyai-server/routes/sessions.js

The most important route — generates the study plan.

```js
router.post('/generate', auth, async (req, res) => {
  const subjects = await Subject.find({ userId });

  subjects.forEach(subject => {
    // High priority = 4 sessions, Medium = 3, Low = 2
    const count = subject.priority === 'High' ? 4 : subject.priority === 'Medium' ? 3 : 2;

    // Split topics string into array, cycle through them
    const topicList = subject.topics.split(',').map(t => t.trim());

    for (let i = 0; i < count; i++) {
      sessions.push({
        day:       days[slotIdx % days.length],       // cycles Mon-Fri
        startTime: times[slotIdx % times.length],     // cycles 8AM, 9:10AM, 2PM, 4PM
        topic:     topicList[i % topicList.length],   // cycles through topics
        priority:  subject.priority,
        status:    'pending',
      });
      slotIdx++;
    }
  });

  await Session.insertMany(sessions);
});
```

Toggle done/pending:
```js
router.put('/:id/toggle', auth, async (req, res) => {
  session.status = session.status === 'done' ? 'pending' : 'done';
  await session.save();
  res.json(session);
});
```

---

### studyai-server/routes/analysis.js

Two Groq AI endpoints.

**POST /groq** — full analysis, saved to DB:
- Fetches user + subjects + sessions from MongoDB
- Computes per-subject completion %
- Sends structured prompt to Groq (llama-3.3-70b-versatile)
- Saves result to Analysis collection
- Returns plain text paragraph

**POST /schedule-suggestion** — NOT saved to DB:
- Same data fetch
- Different prompt — asks Groq for specific schedule change recommendations
- Returns numbered suggestions
- Frontend shows them in a dismissable panel

**Lazy Groq init** — avoids error when dotenv hasn't loaded yet:
```js
let groqClient = null;
function getGroq() {
  if (!groqClient) groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return groqClient;
}
```

---

### studyai-client/src/api.js

Single file for all AJAX calls using axios.

```js
const api = axios.create({ baseURL: '/api' });

// Interceptor — attaches JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// All API functions exported individually
export const login              = (data) => api.post('/auth/login', data);
export const getSessions        = ()     => api.get('/sessions');
export const toggleSession      = (id)   => api.put(`/sessions/${id}/toggle`);
export const getGroqAnalysis    = ()     => api.post('/analysis/groq');
export const getScheduleSuggestion = ()  => api.post('/analysis/schedule-suggestion');
// ... etc
```

The Vite proxy (`vite.config.js`) forwards `/api` calls to `http://localhost:3001`
so the frontend never needs to hardcode the backend URL.

---

### studyai-client/src/App.jsx

React Router setup with protected routes.

```jsx
// Protected wrapper — redirects to /login if no token
function Protected({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

// Routes
<Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
```

---

### studyai-client/src/pages/Login.jsx

AJAX login with error handling.

```jsx
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const { data } = await login({ email, password });  // AJAX POST /api/auth/login
    localStorage.setItem('token', data.token);          // store JWT
    navigate(data.profileComplete ? '/dashboard' : '/step1');
  } catch (err) {
    setError(err.response?.data?.error || 'Login failed');
  }
};
```

---

### studyai-client/src/pages/Step2.jsx

Subject configuration before adding to list.

Key pattern — user fills all fields THEN clicks + to add:
```jsx
const addSubjectToList = () => {
  setSubjects(prev => [...prev, { ...form, name: form.name.trim() }]);
  setForm(EMPTY);  // reset form for next subject
};

// On Continue — saves each subject to DB one by one
for (const sub of subjects) {
  await addSubject(sub);  // POST /api/subjects
}
```

---

### studyai-client/src/pages/Dashboard.jsx

Most complex page. Uses `Promise.all` to load 3 APIs in parallel:

```jsx
const [uRes, subRes, sesRes] = await Promise.all([
  getMe(), getSubjects(), getSessions()
]);
```

Log modal — `modal` state controls what's open:
- `null` = closed
- `'extra'` = extra session modal (no planned session)
- `session object` = log modal for that specific session

```jsx
const [modal, setModal] = useState(null);

// In Today panel
<button onClick={() => setModal(s)}>Log</button>           // planned session
<button onClick={() => setModal('extra')}>+ Extra</button>  // extra session

// Modal receives session or null
<LogModal session={modal === 'extra' ? null : modal} />
```

---

### studyai-client/src/pages/Schedule.jsx

AI Schedule Advice button — calls Groq, shows result inline, NOT saved:

```jsx
const handleSuggestion = async () => {
  setSugOpen(true);
  const { data } = await getScheduleSuggestion();  // POST /api/analysis/schedule-suggestion
  setSuggestion(data.suggestion);
  // suggestion shown in panel, never written to DB
};
```

"Apply Changes" button links to `/schedule/edit` so user can act on the advice.

---

### studyai-client/src/pages/Analysis.jsx

Groq AI analysis — saved to DB for history:

```jsx
const handleAnalyse = async () => {
  const { data } = await getGroqAnalysis();  // POST /api/analysis/groq — saves to DB
  setAnalysis(data.analysis);
  const h = await getAnalysisHistory();      // GET /api/analysis/history
  setHistory(h.data);                        // show all past analyses below
};
```

---

## API Reference

| Method | Endpoint                          | Auth | Description                        |
|--------|-----------------------------------|------|------------------------------------|
| POST   | /api/auth/register                | No   | Create account                     |
| POST   | /api/auth/login                   | No   | Login, get JWT                     |
| GET    | /api/users/me                     | Yes  | Get logged-in user                 |
| PUT    | /api/users/profile                | Yes  | Save Step 1 data                   |
| PUT    | /api/users/schedule               | Yes  | Save Step 3 preferences            |
| DELETE | /api/users/reset                  | Yes  | Wipe subjects + sessions           |
| GET    | /api/subjects                     | Yes  | Get all subjects                   |
| POST   | /api/subjects                     | Yes  | Add a subject                      |
| PUT    | /api/subjects/:id                 | Yes  | Update subject                     |
| DELETE | /api/subjects/:id                 | Yes  | Delete subject                     |
| POST   | /api/sessions/generate            | Yes  | Generate sessions from subjects    |
| GET    | /api/sessions                     | Yes  | Get all sessions                   |
| PUT    | /api/sessions/:id/toggle          | Yes  | Toggle done/pending                |
| POST   | /api/analysis/groq                | Yes  | Groq analysis — saved to DB        |
| GET    | /api/analysis/history             | Yes  | Get past 10 analyses               |
| POST   | /api/analysis/schedule-suggestion | Yes  | Groq schedule advice — NOT saved   |
| GET    | /api/studylogs                    | Yes  | Get all study logs                 |
| POST   | /api/studylogs                    | Yes  | Log a study session                |
| DELETE | /api/studylogs/:id                | Yes  | Delete a log                       |

---

## Data Flow Summary

```
User registers
  → JWT stored in localStorage
  → Step 1: profile saved to users collection
  → Step 2: subjects saved to subjects collection
  → Step 3: schedule prefs saved to users, sessions generated in sessions collection

Dashboard loads
  → 3 parallel AJAX calls: GET /users/me, /subjects, /sessions
  → React state updated, UI renders from real MongoDB data

Toggle session
  → PUT /sessions/:id/toggle
  → MongoDB updated, React state updated (no page reload)

Log session
  → POST /studylogs
  → Saved to studylogs collection
  → Session toggled to done

AI Analysis
  → POST /analysis/groq
  → Server fetches all user data from MongoDB
  → Sends to Groq API with structured prompt
  → Response saved to analyses collection
  → Returned to frontend

AI Schedule Advice
  → POST /analysis/schedule-suggestion
  → Same data fetch + different prompt
  → Response returned to frontend only — never saved
```

---

## MongoDB Collections

| Collection | Documents contain                                    |
|------------|------------------------------------------------------|
| users      | Profile, schedule prefs, hashed password             |
| subjects   | Name, priority, difficulty, topics per user          |
| sessions   | Day, time, topic, status (done/pending) per user     |
| analyses   | Groq AI text, timestamp, progress stats              |
| studylogs  | What was studied, duration, notes, isExtra flag      |
