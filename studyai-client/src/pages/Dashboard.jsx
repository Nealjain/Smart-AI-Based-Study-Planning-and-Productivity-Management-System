import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { FAKE_USER, FAKE_SUBJECTS, FAKE_SESSIONS } from '../fakeData';

export default function Dashboard() {
  const [sessions, setSessions] = useState(FAKE_SESSIONS);

  const handleToggle = (id) => {
    setSessions(prev => prev.map(s =>
      s._id === id ? { ...s, status: s.status === 'done' ? 'pending' : 'done' } : s
    ));
  };

  const done = sessions.filter(s => s.status === 'done').length;
  const total = sessions.length;
  const overallPct = Math.round((done / total) * 100);
  const todayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  const todaySessions = sessions.filter(s => s.day === todayName);
  const daysLeft = Math.max(0, Math.ceil((new Date(FAKE_USER.targetDate) - new Date()) / 86400000));

  return (
    <>
      <Header />

      <div className="dash-header">
        <p>Welcome back</p>
        <h1>{FAKE_USER.firstName} {FAKE_USER.lastName}</h1>
        <span>
          {FAKE_USER.goal} &nbsp;·&nbsp;
          Target: {new Date(FAKE_USER.targetDate).toLocaleDateString()} &nbsp;·&nbsp;
          {daysLeft} days remaining
        </span>
      </div>

      <section className="section alt">
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value">{FAKE_SUBJECTS.length}</div>
            <div className="stat-label">Subjects</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{overallPct}%</div>
            <div className="stat-label">Overall Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{done}</div>
            <div className="stat-label">Sessions Done</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{total - done}</div>
            <div className="stat-label">Sessions Remaining</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="two-col">
          <div className="panel">
            <h3>Subject Progress</h3>
            {FAKE_SUBJECTS.map(sub => {
              const subSessions = sessions.filter(s => s.subjectName === sub.name);
              const subDone = subSessions.filter(s => s.status === 'done').length;
              const pct = subSessions.length ? Math.round((subDone / subSessions.length) * 100) : sub.progress;
              return (
                <div className="progress-item" key={sub._id}>
                  <div className="progress-label">
                    <span>{sub.name}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="panel">
            <h3>Today — {todayName}</h3>
            {todaySessions.length === 0 ? (
              <p style={{ color: '#999', fontSize: '0.88rem' }}>No sessions scheduled today. Enjoy your rest day.</p>
            ) : (
              <ul className="task-list">
                {todaySessions.map(s => (
                  <li key={s._id}>
                    <div className={`task-check ${s.status === 'done' ? 'done' : ''}`} onClick={() => handleToggle(s._id)}>
                      {s.status === 'done' ? '✓' : ''}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{s.subjectName} — {s.topic}</div>
                      <div style={{ fontSize: '0.78rem', color: '#999' }}>{s.duration}</div>
                    </div>
                    <span className="task-time">{s.startTime}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="section alt">
        <h2>This Week</h2>
        <p className="section-sub">Your AI-generated study sessions. Click status to toggle.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Day</th><th>Time</th><th>Subject</th>
                <th>Topic</th><th>Duration</th><th>Priority</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map(s => (
                <tr key={s._id}>
                  <td>{s.day}</td>
                  <td>{s.startTime}</td>
                  <td>{s.subjectName}</td>
                  <td>{s.topic}</td>
                  <td>{s.duration}</td>
                  <td><span className={`badge badge-${s.priority.toLowerCase()}`}>{s.priority}</span></td>
                  <td>
                    <span className={`badge badge-${s.status}`} onClick={() => handleToggle(s._id)} style={{ cursor: 'pointer' }}>
                      {s.status === 'done' ? 'Done' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 16, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Link to="/schedule" className="btn btn-secondary btn-sm">Full Schedule</Link>
          <Link to="/analysis" className="btn btn-primary btn-sm">View AI Analysis</Link>
        </div>
      </section>

      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
