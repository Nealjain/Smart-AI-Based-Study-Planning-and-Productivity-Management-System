import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getSubjects, getStudyLogs, addStudyLog, deleteStudyLog } from '../api';

const DURATIONS = ['30 min', '45 min', '1 hr', '1.5 hrs', '2 hrs', '2.5 hrs', '3 hrs'];

// Empty form state
const EMPTY = { subject: '', topic: '', duration: '1 hr', notes: '', isExtra: false, studiedOn: new Date().toISOString().split('T')[0] };

export default function StudyLog() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [logs, setLogs]         = useState([]);
  const [form, setForm]         = useState(EMPTY);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');

  // Load subjects (for dropdown) and existing logs
  useEffect(() => {
    Promise.all([getSubjects(), getStudyLogs()])
      .then(([subRes, logRes]) => {
        setSubjects(subRes.data);
        setLogs(logRes.data);
        // Pre-select first subject
        if (subRes.data.length > 0) setForm(f => ({ ...f, subject: subRes.data[0].name }));
      })
      .catch(err => { if (err.response?.status === 401) navigate('/login'); })
      .finally(() => setLoading(false));
  }, [navigate]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Submit a new log entry
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.topic.trim()) { setError('Please enter what topic you studied'); return; }
    setError('');
    setSaving(true);
    try {
      const { data } = await addStudyLog(form);
      setLogs(prev => [data, ...prev]);   // add to top of list
      setSuccess('Study session logged!');
      setForm(f => ({ ...EMPTY, subject: f.subject })); // reset but keep subject
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save log');
    } finally {
      setSaving(false);
    }
  };

  // Delete a log entry
  const handleDelete = async (id) => {
    try {
      await deleteStudyLog(id);
      setLogs(prev => prev.filter(l => l._id !== id));
    } catch { /* silent */ }
  };

  if (loading) return <><Header /><div style={{ textAlign: 'center', padding: 80, color: '#666' }}>Loading...</div></>;

  // Group logs by date for display
  const grouped = logs.reduce((acc, log) => {
    const date = new Date(log.studiedOn).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    if (!acc[date]) acc[date] = [];
    acc[date].push(log);
    return acc;
  }, {});

  return (
    <>
      <Header />

      <div className="dash-header">
        <p>Track Your Progress</p>
        <h1>Study Log</h1>
        <span>Log what you studied — planned sessions or extra work</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 24, padding: '32px 48px', maxWidth: 1100, margin: '0 auto' }}>

        {/* ── Left: Log form ── */}
        <div>
          <div className="panel">
            <h3 style={{ marginBottom: 20 }}>Log a Study Session</h3>

            {error   && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit}>

              {/* Subject */}
              <div className="form-group">
                <label>Subject</label>
                <select value={form.subject} onChange={e => set('subject', e.target.value)} required>
                  {subjects.map(s => <option key={s._id}>{s.name}</option>)}
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Topic */}
              <div className="form-group">
                <label>What did you study?</label>
                <input
                  value={form.topic}
                  onChange={e => set('topic', e.target.value)}
                  placeholder="e.g. Integration by parts, Binary search trees"
                  required
                />
              </div>

              {/* Duration + Date */}
              <div className="form-row">
                <div className="form-group">
                  <label>Duration</label>
                  <select value={form.duration} onChange={e => set('duration', e.target.value)}>
                    {DURATIONS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={form.studiedOn} onChange={e => set('studiedOn', e.target.value)} />
                </div>
              </div>

              {/* Notes */}
              <div className="form-group">
                <label>Notes (optional)</label>
                <textarea
                  value={form.notes}
                  onChange={e => set('notes', e.target.value)}
                  placeholder="e.g. Struggled with recursion, need to revise again"
                  style={{ minHeight: 70 }}
                />
              </div>

              {/* Extra session toggle */}
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isExtra}
                    onChange={e => set('isExtra', e.target.checked)}
                    style={{ width: 16, height: 16, cursor: 'pointer' }}
                  />
                  <span>This was an <strong>extra session</strong> (not in my plan)</span>
                </label>
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                {saving ? 'Saving...' : 'Log This Session'}
              </button>
            </form>
          </div>
        </div>

        {/* ── Right: Log history ── */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>Your Study History</h3>
            <span style={{ fontSize: '0.82rem', color: '#666' }}>{logs.length} sessions logged</span>
          </div>

          {logs.length === 0 ? (
            <div style={{ background: '#f9fafb', border: '1px dashed #e2e6f0', borderRadius: 10, padding: '40px 24px', textAlign: 'center', color: '#9ca3af' }}>
              <p style={{ fontWeight: 600, color: '#4f46e5', marginBottom: 4 }}>Nothing logged yet</p>
              <p style={{ fontSize: '0.88rem' }}>Use the form to log your first study session.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {Object.entries(grouped).map(([date, dayLogs]) => (
                <div key={date}>
                  {/* Date heading */}
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, paddingBottom: 6, borderBottom: '2px solid #e0e7ff' }}>
                    {date}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {dayLogs.map(log => (
                      <div key={log._id} style={{ background: '#fff', border: `1px solid ${log.isExtra ? '#fde68a' : '#e2e6f0'}`, borderLeft: `4px solid ${log.isExtra ? '#f59e0b' : '#4f46e5'}`, borderRadius: 8, padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{log.subject}</span>
                            {log.isExtra && (
                              <span style={{ background: '#fef3c7', color: '#d97706', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}>Extra</span>
                            )}
                            <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: '#888' }}>{log.duration}</span>
                          </div>
                          <div style={{ fontSize: '0.88rem', color: '#333', marginBottom: log.notes ? 4 : 0 }}>
                            📖 {log.topic}
                          </div>
                          {log.notes && (
                            <div style={{ fontSize: '0.78rem', color: '#888', fontStyle: 'italic' }}>
                              {log.notes}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(log._id)}
                          style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '1rem', padding: '2px 6px', flexShrink: 0 }}
                          title="Delete this log"
                        >✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
