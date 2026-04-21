import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getSessions, toggleSession, getScheduleSuggestion } from '../api';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SUBJECT_COLORS = ['#4f46e5', '#f59e0b', '#10b981', '#a855f7', '#f43f5e', '#0ea5e9', '#ec4899'];

export default function Schedule() {
  const navigate = useNavigate();
  const [sessions, setSessions]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [subjectColorMap, setSubjectColorMap] = useState({});

  // AI suggestion state
  const [suggestion, setSuggestion]       = useState('');
  const [sugLoading, setSugLoading]       = useState(false);
  const [sugError, setSugError]           = useState('');
  const [sugOpen, setSugOpen]             = useState(false);

  useEffect(() => {
    getSessions()
      .then(({ data }) => {
        setSessions(data);
        const names = [...new Set(data.map(s => s.subjectName))];
        const map = {};
        names.forEach((n, i) => { map[n] = SUBJECT_COLORS[i % SUBJECT_COLORS.length]; });
        setSubjectColorMap(map);
      })
      .catch(err => { if (err.response?.status === 401) navigate('/login'); })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleToggle = async (id) => {
    try {
      const { data } = await toggleSession(id);
      setSessions(prev => prev.map(s => s._id === id ? data : s));
    } catch { /* silent */ }
  };

  const handleSuggestion = async () => {
    setSugLoading(true);
    setSugError('');
    setSuggestion('');
    setSugOpen(true);
    try {
      const { data } = await getScheduleSuggestion();
      setSuggestion(data.suggestion || '');
    } catch (err) {
      setSugError(err.response?.data?.error || 'Failed to get suggestion');
    } finally {
      setSugLoading(false);
    }
  };

  const done = sessions.filter(s => s.status === 'done').length;

  if (loading) return <><Header /><div style={{ textAlign: 'center', padding: 80, color: '#666' }}>Loading schedule...</div></>;

  return (
    <>
      <Header />

      <section className="section">
        <h2>Full Schedule</h2>
        <p className="section-sub">Click any session to mark it complete or pending.</p>

        {/* Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: '0.88rem', color: '#666' }}>{done} of {sessions.length} sessions completed</span>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/dashboard" className="btn btn-secondary btn-sm">Dashboard</Link>
            <Link to="/schedule/edit" className="btn btn-secondary btn-sm">Edit Schedule</Link>
            <button
              onClick={handleSuggestion}
              disabled={sugLoading}
              className="btn btn-sm"
              style={{ background: sugLoading ? '#a5b4fc' : '#4f46e5', color: '#fff', border: 'none', cursor: sugLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              {sugLoading && (
                <span style={{ width: 12, height: 12, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
              )}
              {sugLoading ? 'Thinking...' : 'AI Schedule Advice'}
            </button>
            <Link to="/analysis" className="btn btn-primary btn-sm">AI Analysis</Link>
          </div>
        </div>

        {/* AI Suggestion panel — shown when open */}
        {sugOpen && (
          <div style={{ background: '#fff', border: '1px solid #c7d2fe', borderLeft: '4px solid #4f46e5', borderRadius: 10, padding: '20px 22px', marginBottom: 24, position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontWeight: 700, color: '#4f46e5', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                AI Schedule Suggestion
              </span>
              <button onClick={() => setSugOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#999', lineHeight: 1 }}>×</button>
            </div>

            {sugLoading && (
              <p style={{ color: '#666', fontSize: '0.9rem' }}>Analysing your schedule and progress...</p>
            )}
            {sugError && (
              <div className="alert alert-error">{sugError}</div>
            )}
            {suggestion && (
              <div style={{ fontSize: '0.9rem', color: '#1a1a2e', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                {suggestion}
              </div>
            )}

            {suggestion && (
              <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                <Link to="/schedule/edit" className="btn btn-primary btn-sm">Apply Changes</Link>
                <button onClick={handleSuggestion} className="btn btn-secondary btn-sm">Refresh</button>
              </div>
            )}
          </div>
        )}

        {/* Subject colour legend */}
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          {Object.entries(subjectColorMap).map(([name, color]) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600 }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, background: color }} />
              {name}
            </div>
          ))}
        </div>

        {/* Calendar */}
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
                    <div
                      key={s._id}
                      className="session-block"
                      style={{ borderLeft: `3px solid ${subjectColorMap[s.subjectName] || '#4f46e5'}`, cursor: 'pointer' }}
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

      {/* Summary */}
      <section className="section alt">
        <h2>Summary</h2>
        <div className="stat-grid" style={{ maxWidth: 700 }}>
          <div className="stat-card"><div className="stat-value">{sessions.length}</div><div className="stat-label">Total Sessions</div></div>
          <div className="stat-card"><div className="stat-value">{done}</div><div className="stat-label">Completed</div></div>
          <div className="stat-card"><div className="stat-value">{sessions.length - done}</div><div className="stat-label">Remaining</div></div>
          <div className="stat-card"><div className="stat-value">{sessions.length ? Math.round((done / sessions.length) * 100) : 0}%</div><div className="stat-label">Completion Rate</div></div>
        </div>
      </section>

      <footer><p>2026 StudyAI</p></footer>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
