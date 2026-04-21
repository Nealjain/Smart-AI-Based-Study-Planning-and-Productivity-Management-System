export const FAKE_USER = {
  firstName: 'Neal',
  lastName: 'Jain',
  email: 'neal@example.com',
  goal: 'Final Year University Exams',
  level: 'Undergraduate',
  hoursPerDay: '3 - 4 hours',
  startDate: '2026-04-01',
  targetDate: '2026-06-15',
  studyTime: 'Morning',
  studyDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  sessionLen: '1 hour',
  learningStyle: 'Mixed',
};

export const FAKE_SUBJECTS = [
  { _id: 's1', name: 'Mathematics',       priority: 'High',   progress: 62, difficulty: 'Hard',     weeklyHours: '6 - 8 hrs/week' },
  { _id: 's2', name: 'Data Structures',   priority: 'High',   progress: 45, difficulty: 'Hard',     weeklyHours: '6 - 8 hrs/week' },
  { _id: 's3', name: 'Web Development',   priority: 'Medium', progress: 78, difficulty: 'Moderate', weeklyHours: '3 - 5 hrs/week' },
  { _id: 's4', name: 'Database Systems',  priority: 'Medium', progress: 50, difficulty: 'Moderate', weeklyHours: '3 - 5 hrs/week' },
  { _id: 's5', name: 'English',           priority: 'Low',    progress: 85, difficulty: 'Easy',     weeklyHours: '1 - 2 hrs/week' },
];

export const FAKE_SESSIONS = [
  { _id: 'se1',  subjectName: 'Mathematics',      day: 'Mon', startTime: '8:00 AM',  duration: '1 hr',    topic: 'Calculus',          priority: 'High',   status: 'done'    },
  { _id: 'se2',  subjectName: 'Data Structures',  day: 'Mon', startTime: '9:10 AM',  duration: '1 hr',    topic: 'Binary Trees',      priority: 'High',   status: 'done'    },
  { _id: 'se3',  subjectName: 'Web Development',  day: 'Tue', startTime: '8:00 AM',  duration: '1 hr',    topic: 'React Hooks',       priority: 'Medium', status: 'done'    },
  { _id: 'se4',  subjectName: 'Database Systems', day: 'Tue', startTime: '9:10 AM',  duration: '1 hr',    topic: 'SQL Joins',         priority: 'Medium', status: 'done'    },
  { _id: 'se5',  subjectName: 'Mathematics',      day: 'Wed', startTime: '8:00 AM',  duration: '1 hr',    topic: 'Linear Algebra',    priority: 'High',   status: 'done'    },
  { _id: 'se6',  subjectName: 'Data Structures',  day: 'Wed', startTime: '9:10 AM',  duration: '1 hr',    topic: 'Graph Algorithms',  priority: 'High',   status: 'done'    },
  { _id: 'se7',  subjectName: 'English',          day: 'Wed', startTime: '2:00 PM',  duration: '45 min',  topic: 'Essay Writing',     priority: 'Low',    status: 'done'    },
  { _id: 'se8',  subjectName: 'Mathematics',      day: 'Thu', startTime: '8:00 AM',  duration: '1 hr',    topic: 'Probability',       priority: 'High',   status: 'done'    },
  { _id: 'se9',  subjectName: 'Web Development',  day: 'Thu', startTime: '9:10 AM',  duration: '1 hr',    topic: 'Node.js Basics',    priority: 'Medium', status: 'pending' },
  { _id: 'se10', subjectName: 'Database Systems', day: 'Thu', startTime: '2:00 PM',  duration: '1 hr',    topic: 'Normalization',     priority: 'Medium', status: 'pending' },
  { _id: 'se11', subjectName: 'Mathematics',      day: 'Fri', startTime: '8:00 AM',  duration: '1 hr',    topic: 'Statistics',        priority: 'High',   status: 'pending' },
  { _id: 'se12', subjectName: 'Data Structures',  day: 'Fri', startTime: '9:10 AM',  duration: '1 hr',    topic: 'Dynamic Programming', priority: 'High', status: 'pending' },
  { _id: 'se13', subjectName: 'English',          day: 'Fri', startTime: '2:00 PM',  duration: '45 min',  topic: 'Grammar Review',    priority: 'Low',    status: 'pending' },
  { _id: 'se14', subjectName: 'Web Development',  day: 'Sat', startTime: '10:00 AM', duration: '1.5 hr',  topic: 'REST APIs',         priority: 'Medium', status: 'pending' },
  { _id: 'se15', subjectName: 'Database Systems', day: 'Sat', startTime: '12:00 PM', duration: '1 hr',    topic: 'Indexing',          priority: 'Medium', status: 'pending' },
];

export const FAKE_AI_ANALYSIS = {
  overallScore: 72,
  studyStreak: 8,
  totalHoursStudied: 24,
  estimatedReadiness: 68,
  strengths: ['Web Development', 'English'],
  needsAttention: ['Data Structures', 'Database Systems'],
  weeklyTrend: [
    { week: 'Week 1', hours: 8,  sessions: 5 },
    { week: 'Week 2', hours: 12, sessions: 8 },
    { week: 'Week 3', hours: 10, sessions: 7 },
    { week: 'Week 4', hours: 14, sessions: 9 },
  ],
  subjectInsights: [
    { subject: 'Mathematics',      score: 62, trend: 'up',   tip: 'Focus more on Statistics and Probability before the exam.' },
    { subject: 'Data Structures',  score: 45, trend: 'down', tip: 'Dynamic Programming needs more practice. Add 2 extra sessions per week.' },
    { subject: 'Web Development',  score: 78, trend: 'up',   tip: 'Strong progress. Complete REST APIs module to finish this subject.' },
    { subject: 'Database Systems', score: 50, trend: 'flat', tip: 'Normalization and Indexing are key exam topics. Prioritize these.' },
    { subject: 'English',          score: 85, trend: 'up',   tip: 'Excellent progress. Maintain current pace.' },
  ],
  recommendations: [
    'Increase Data Structures sessions from 2 to 4 per week.',
    'You are 8 days behind on Database Systems. Reschedule missed sessions.',
    'Your peak performance time is Morning. Keep scheduling sessions at 8:00 AM.',
    'You have 55 days until your target date. Current pace needs 15% improvement.',
    'Take a full rest day on Sunday to avoid burnout.',
  ],
};
