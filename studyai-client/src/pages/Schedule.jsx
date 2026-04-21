import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { FAKE_SESSIONS } from '../fakeData';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const COLORS = { 'Mathematics': '', 'Data Structures': 'color-1', 'Web Development': 'color-2', 'Database Systems': 'color-3', 'English': 'color-4' };

export default function Schedule() {
  const [sessions, setSessions] = useState(FAKE_SESSIONS);

  const handleToggle = (id) => {
    setSessions(prev => prev.map(s =>
      s._id === id ? { ...s, status: s.status === 'done' ? 'pending' : 'done' } : s
    ));
  };

  const done = sessions.filter(s => s.status === 'done').length;

  return (
    <>
      <Header />

      <section className="section">
        <h2>Full Schedule</h2>
        <p className="section-sub">Click any session to mark it complete or pending.</p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: '0.88rem', color: '#666' }}>{done} of {sessions.length} sessions completed</span>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/dashboard" className="btn btn-secondary btn-sm">Dashboard</Link>
            <Link to="/analysis" className="btn btn-primary btn-sm">AI Analysis</Link>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          {Object.entries(COLORS).map(([name, cls]) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600 }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, background: cls === '' ? '#4f46e5' : cls === 'color-1' ? '#f59e0b' : cls === 'color-2' ? '#10b981' : cls === 'color-3' ? '#a855f7' : '#f43f5e' }} />
              {name}
            </div>
          ))}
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
                    <p style={{ fontSize: '0.72rem', color: '#ccc', textAlign: 'center', marginTop: 14 }}>Rest</p>
                  )}
                  {daySessions.map(s => (
                    <div key={s._id} className={`session-block ${COLORS[s.subjectName] || ''}`} onClick={() => handleToggle(s._id)}>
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
        <div className="stat-grid" style={{ maxWidth: 700 }}>
          <div className="stat-card"><div className="stat-value">{sessions.length}</div><div className="stat-label">Total Sessions</div></div>
          <div className="stat-card"><div className="stat-value">{done}</div><div className="stat-label">Completed</div></div>
          <div className="stat-card"><div className="stat-value">{sessions.length - done}</div><div className="stat-label">Remaining</div></div>
          <div className="stat-card"><div className="stat-value">{Math.round((done / sessions.length) * 100)}%</div><div className="stat-label">Completion Rate</div></div>
        </div>
      </section>

      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
