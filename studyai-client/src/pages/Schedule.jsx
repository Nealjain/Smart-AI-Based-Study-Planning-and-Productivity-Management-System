import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { getSessions, toggleSession } from '../api';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const COLOR_MAP = {};
const COLORS = ['', 'color-1', 'color-2', 'color-3', 'color-4'];
let colorIndex = 0;

function getColor(name) {
  if (!COLOR_MAP[name]) {
    COLOR_MAP[name] = COLORS[colorIndex % COLORS.length];
    colorIndex++;
  }
  return COLOR_MAP[name];
}

export default function Schedule() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSessions().then(r => setSessions(r.data)).finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id) => {
    const { data } = await toggleSession(id);
    setSessions(prev => prev.map(s => s._id === id ? data : s));
  };

  const done = sessions.filter(s => s.status === 'done').length;

  if (loading) return <><Header /><div className="loading">Loading...</div></>;

  return (
    <>
      <Header />

      <section className="section">
        <h2>Full Schedule</h2>
        <p className="section-sub">Click any session to mark it complete.</p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: '0.88rem', color: '#666' }}>
            {done} of {sessions.length} sessions completed
          </span>
          <Link to="/dashboard" className="btn btn-secondary btn-sm">Back to Dashboard</Link>
        </div>

        <div className="calendar-grid">
          {DAYS.map(day => {
            const daySessions = sessions.filter(s => s.day === day);
            return (
              <div className="cal-day" key={day}>
                <div className="cal-day-header">
                  {day}
                  <span className="cal-date">{daySessions.length}</span>
                </div>
                <div className="cal-day-body">
                  {daySessions.length === 0 && (
                    <p style={{ fontSize: '0.72rem', color: '#ccc', textAlign: 'center', marginTop: 14 }}>
                      Rest
                    </p>
                  )}
                  {daySessions.map(s => (
                    <div
                      key={s._id}
                      className={`session-block ${getColor(s.subjectName)}`}
                      onClick={() => handleToggle(s._id)}
                    >
                      <div className="session-name">{s.subjectName}</div>
                      <div className="session-time">{s.startTime} · {s.duration}</div>
                      <div className={`session-status ${s.status}`}>
                        {s.status === 'done' ? 'Done' : 'Pending'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section alt">
        <h2>Summary</h2>
        <p className="section-sub">Overview of your study plan.</p>
        <div className="stat-grid" style={{ maxWidth: 700 }}>
          <div className="stat-card">
            <div className="stat-value">{sessions.length}</div>
            <div className="stat-label">Total Sessions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{done}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{sessions.length - done}</div>
            <div className="stat-label">Remaining</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {sessions.length ? Math.round((done / sessions.length) * 100) : 0}%
            </div>
            <div className="stat-label">Completion Rate</div>
          </div>
        </div>
      </section>

      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
