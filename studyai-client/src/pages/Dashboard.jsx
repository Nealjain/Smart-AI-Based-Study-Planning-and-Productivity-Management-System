import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { getMe, getSessions, getSubjects, toggleSession } from '../api';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMe(), getSubjects(), getSessions()])
      .then(([u, s, se]) => {
        setUser(u.data);
        setSubjects(s.data);
        setSessions(se.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id) => {
    const { data } = await toggleSession(id);
    setSessions(prev => prev.map(s => s._id === id ? data : s));
  };

  if (loading) return <><Header /><div className="loading">Loading...</div></>;

  const done = sessions.filter(s => s.status === 'done').length;
  const total = sessions.length;
  const overallPct = total ? Math.round((done / total) * 100) : 0;

  const todayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  const todaySessions = sessions.filter(s => s.day === todayName);

  const daysLeft = user?.targetDate
    ? Math.max(0, Math.ceil((new Date(user.targetDate) - new Date()) / 86400000))
    : null;

  return (
    <>
      <Header />

      <div className="dash-header">
        <p>Welcome back</p>
        <h1>{user?.firstName} {user?.lastName}</h1>
        <span>
          {user?.goal}
          {user?.targetDate && ` · Target: ${new Date(user.targetDate).toLocaleDateString()}`}
          {daysLeft !== null && ` · ${daysLeft} days remaining`}
        </span>
      </div>

      <section className="section alt">
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value">{subjects.length}</div>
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
            {subjects.length === 0 && (
              <p style={{ color: '#999', fontSize: '0.88rem' }}>No subjects found.</p>
            )}
            {subjects.map(sub => {
              const subSessions = sessions.filter(s => s.subjectName === sub.name);
              const subDone = subSessions.filter(s => s.status === 'done').length;
              const pct = subSessions.length ? Math.round((subDone / subSessions.length) * 100) : 0;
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
            {todaySessions.length === 0 && (
              <p style={{ color: '#999', fontSize: '0.88rem' }}>No sessions scheduled today.</p>
            )}
            <ul className="task-list">
              {todaySessions.map(s => (
                <li key={s._id}>
                  <div
                    className={`task-check ${s.status === 'done' ? 'done' : ''}`}
                    onClick={() => handleToggle(s._id)}
                  >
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
          </div>
        </div>
      </section>

      <section className="section alt">
        <h2>This Week</h2>
        <p className="section-sub">Your generated study sessions.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Day</th>
                <th>Time</th>
                <th>Subject</th>
                <th>Topic</th>
                <th>Duration</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions.slice(0, 10).map(s => (
                <tr key={s._id}>
                  <td>{s.day}</td>
                  <td>{s.startTime}</td>
                  <td>{s.subjectName}</td>
                  <td>{s.topic}</td>
                  <td>{s.duration}</td>
                  <td>
                    <span className={`badge badge-${s.priority?.toLowerCase()}`}>{s.priority}</span>
                  </td>
                  <td>
                    <span
                      className={`badge badge-${s.status}`}
                      onClick={() => handleToggle(s._id)}
                    >
                      {s.status === 'done' ? 'Done' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Link to="/schedule" className="btn btn-secondary btn-sm">View Full Schedule</Link>
        </div>
      </section>

      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
