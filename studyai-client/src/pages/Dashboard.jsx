import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getMe, getSubjects, getSessions, toggleSession, addStudyLog } from '../api';

const DURATIONS = ['30 min', '45 min', '1 hr', '1.5 hrs', '2 hrs', '2.5 hrs', '3 hrs'];
const WEEK_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Modal overlay for logging a session
function LogModal({ session, subjects, onClose, onSaved }) {
  const [topic, setTopic]       = useState(session ? session.topic : '');
  const [subject, setSubject]   = useState(session ? session.subjectName : (subjects[0]?.name || ''));
  const [duration, setDuration] = useState(session ? session.duration || '1 hr' : '1 hr');
  const [notes, setNotes]       = useState('');
  const [saving, setSaving]     = useState(false);
  const [success, setSuccess]   = useState('');
  const isExtra = !session; // no session = extra

  const handleSave = async () => {
    if (!topic.trim()) return;
    setSaving(true);
    try {
      await addStudyLog({
        subject:   session ? session.subjectName : subject,
        topic,
        duration,
        notes,
        isExtra,
        studiedOn: new Date().toISOString(),
      });
      // Mark planned session as done
      if (session && session.status !== 'done') {
        await toggleSession(session._id);
      }
      setSuccess('Logged successfully!');
      setTimeout(() => { onSaved(); onClose(); }, 1000);
    } catch { /* silent */ }
    finally { setSaving(false); }
  };

  return (
    // Dark overlay
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      {/* Modal box — stop click propagating to overlay */}
      <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 14, padding: '28px 28px 24px', width: '100%', maxWidth: 440, boxShadow: '0 8px 40px rgba(0,0,0,0.18)' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{isExtra ? 'Log Extra Session' : 'Log Study Session'}</h3>
            {session && <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#666' }}>{session.subjectName} — {session.topic}</p>}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#999', lineHeight: 1 }}>×</button>
        </div>

        {success && <div className="alert alert-success" style={{ marginBottom: 14, padding: '8px 12px', fontSize: '0.85rem' }}>{success}</div>}

        {/* Subject — only for extra sessions */}
        {isExtra && (
          <div className="form-group">
            <label>Subject</label>
            <select value={subject} onChange={e => setSubject(e.target.value)}>
              {subjects.map(s => <option key={s._id}>{s.name}</option>)}
              <option value="Other">Other</option>
            </select>
          </div>
        )}

        {/* Topic */}
        <div className="form-group">
          <label>What did you study?</label>
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g. Integration by parts"
            autoFocus
          />
        </div>

        {/* Duration */}
        <div className="form-group">
          <label>Duration</label>
          <select value={duration} onChange={e => setDuration(e.target.value)}>
            {DURATIONS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>

        {/* Notes */}
        <div className="form-group">
          <label>Notes (optional)</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="e.g. Need to revise this again"
            style={{ minHeight: 60 }}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
          <button onClick={handleSave} disabled={saving || !topic.trim()} className="btn btn-primary" style={{ flex: 1 }}>
            {saving ? 'Saving...' : 'Save Log'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser]         = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // null = closed, 'extra' = extra modal, session object = planned session modal
  const [modal, setModal] = useState(null);

  const fetchAll = async () => {
    try {
      const [uRes, subRes, sesRes] = await Promise.all([getMe(), getSubjects(), getSessions()]);
      setUser(uRes.data);
      setSubjects(subRes.data);
      setSessions(sesRes.data);
    } catch (err) {
      if (err.response?.status === 401) navigate('/login');
      else setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [navigate]);

  const handleToggle = async (id) => {
    try {
      const { data } = await toggleSession(id);
      setSessions(prev => prev.map(s => s._id === id ? data : s));
    } catch { /* silent */ }
  };

  // After logging, refresh sessions so done status updates
  const handleSaved = () => fetchAll();

  if (loading) return <><Header /><div style={{ textAlign: 'center', padding: 80, color: '#666' }}>Loading your dashboard...</div></>;
  if (error)   return <><Header /><div className="alert alert-error" style={{ margin: 40 }}>{error}</div></>;
  if (!user)   return null;

  const done       = sessions.filter(s => s.status === 'done').length;
  const total      = sessions.length;
  const overallPct = total ? Math.round((done / total) * 100) : 0;
  const todayName  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  const todaySessions = sessions.filter(s => s.day === todayName);
  const daysLeft   = user.targetDate
    ? Math.max(0, Math.ceil((new Date(user.targetDate) - new Date()) / 86400000))
    : '—';

  const thisWeekSessions = WEEK_ORDER.flatMap(day => sessions.filter(s => s.day === day));

  return (
    <>
      <Header />

      {/* Log modal */}
      {modal && (
        <LogModal
          session={modal === 'extra' ? null : modal}
          subjects={subjects}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      <div className="dash-header">
        <p>Welcome back</p>
        <h1>{user.firstName} {user.lastName}</h1>
        <span>
          {user.goal} &nbsp;·&nbsp;
          Target: {user.targetDate ? new Date(user.targetDate).toLocaleDateString() : 'Not set'} &nbsp;·&nbsp;
          {daysLeft} days remaining
        </span>
      </div>

      {/* Stats */}
      <section className="section alt">
        <div className="stat-grid">
          <div className="stat-card"><div className="stat-value">{subjects.length}</div><div className="stat-label">Subjects</div></div>
          <div className="stat-card"><div className="stat-value">{overallPct}%</div><div className="stat-label">Overall Progress</div></div>
          <div className="stat-card"><div className="stat-value">{done}</div><div className="stat-label">Sessions Done</div></div>
          <div className="stat-card"><div className="stat-value">{total - done}</div><div className="stat-label">Sessions Remaining</div></div>
        </div>
      </section>

      {/* Subject progress + Today */}
      <section className="section">
        <div className="two-col">

          <div className="panel">
            <h3>Subject Progress</h3>
            {subjects.map(sub => {
              const subSessions = sessions.filter(s => s.subjectName === sub.name);
              const subDone = subSessions.filter(s => s.status === 'done').length;
              const pct = subSessions.length ? Math.round((subDone / subSessions.length) * 100) : 0;
              return (
                <div className="progress-item" key={sub._id}>
                  <div className="progress-label"><span>{sub.name}</span><span>{pct}%</span></div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
            {subjects.length === 0 && <p style={{ color: '#999', fontSize: '0.88rem' }}>No subjects yet.</p>}
          </div>

          <div className="panel">
            {/* Today header + Extra button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>Today — {todayName}</h3>
              <button
                onClick={() => setModal('extra')}
                style={{ background: '#fff7ed', border: '1px solid #fed7aa', color: '#d97706', borderRadius: 6, padding: '5px 12px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                + Extra Session
              </button>
            </div>

            {todaySessions.length === 0 ? (
              <p style={{ color: '#999', fontSize: '0.88rem' }}>No sessions scheduled today. Rest day!</p>
            ) : (
              <ul className="task-list" style={{ listStyle: 'none' }}>
                {todaySessions.map(s => (
                  <li key={s._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>

                    {/* Done toggle */}
                    <div
                      className={`task-check ${s.status === 'done' ? 'done' : ''}`}
                      onClick={() => handleToggle(s._id)}
                      style={{ flexShrink: 0 }}
                    >
                      {s.status === 'done' ? '✓' : ''}
                    </div>

                    {/* Subject + topic */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.subjectName} — {s.topic}</div>
                      <div style={{ fontSize: '0.75rem', color: '#999' }}>{s.duration}</div>
                    </div>

                    <span className="task-time">{s.startTime}</span>

                    {/* Log button */}
                    <button
                      onClick={() => setModal(s)}
                      style={{ background: '#eef2ff', border: '1px solid #c7d2fe', color: '#4f46e5', borderRadius: 6, padding: '4px 10px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', flexShrink: 0, fontFamily: 'inherit' }}
                    >
                      Log
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </section>

      {/* This Week */}
      <section className="section alt">
        <h2>This Week</h2>
        <p className="section-sub">Your AI-generated study sessions. Click status to toggle.</p>
        {sessions.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: 20 }}>
            No sessions yet. <Link to="/step3" style={{ color: '#4f46e5' }}>Generate your plan</Link>
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {WEEK_ORDER.map(day => {
              const daySessions = thisWeekSessions.filter(s => s.day === day);
              if (daySessions.length === 0) return null;
              return (
                <div key={day}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, paddingBottom: 6, borderBottom: '2px solid #e0e7ff' }}>
                    {day === todayName ? `${day} — Today` : day}
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr><th>Time</th><th>Subject</th><th>Topic</th><th>Duration</th><th>Priority</th><th>Status</th></tr>
                      </thead>
                      <tbody>
                        {daySessions.map(s => (
                          <tr key={s._id}>
                            <td>{s.startTime}</td>
                            <td>{s.subjectName}</td>
                            <td>{s.topic}</td>
                            <td>{s.duration}</td>
                            <td><span className={`badge badge-${s.priority?.toLowerCase()}`}>{s.priority}</span></td>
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
                </div>
              );
            })}
          </div>
        )}
        <div style={{ marginTop: 16, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Link to="/schedule" className="btn btn-secondary btn-sm">Full Schedule</Link>
          <Link to="/analysis" className="btn btn-primary btn-sm">View AI Analysis</Link>
        </div>
      </section>

      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
