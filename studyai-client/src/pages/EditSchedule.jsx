import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getMe, updateSchedule, generateSessions } from '../api';

const DAYS    = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIMES   = ['Morning', 'Afternoon', 'Evening', 'Night'];
const SESSION_LENGTHS = ['30 minutes', '45 minutes', '1 hour', '1.5 hours', '2 hours'];
const BREAK_LENGTHS   = ['5 minutes', '10 minutes', '15 minutes', '20 minutes', '30 minutes'];
const STYLES  = ['Visual', 'Reading / Writing', 'Practice Problems', 'Mixed'];

export default function EditSchedule() {
  const navigate = useNavigate();
  const [studyTime, setStudyTime]         = useState('Morning');
  const [studyDays, setStudyDays]         = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [sessionLen, setSessionLen]       = useState('1 hour');
  const [breakLen, setBreakLen]           = useState('10 minutes');
  const [learningStyle, setLearningStyle] = useState('Mixed');
  const [loading, setLoading]             = useState(true);
  const [saving, setSaving]               = useState(false);
  const [error, setError]                 = useState('');
  const [success, setSuccess]             = useState('');

  // Load current preferences from DB
  useEffect(() => {
    getMe()
      .then(({ data }) => {
        if (data.studyTime)     setStudyTime(data.studyTime);
        if (data.studyDays?.length) setStudyDays(data.studyDays);
        if (data.sessionLen)    setSessionLen(data.sessionLen);
        if (data.breakLen)      setBreakLen(data.breakLen);
        if (data.learningStyle) setLearningStyle(data.learningStyle);
      })
      .catch(err => { if (err.response?.status === 401) navigate('/login'); })
      .finally(() => setLoading(false));
  }, [navigate]);

  const toggleDay = (d) =>
    setStudyDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const handleSave = async () => {
    if (studyDays.length === 0) { setError('Select at least one study day'); return; }
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await updateSchedule({ studyTime, studyDays, sessionLen, breakLen, learningStyle });
      await generateSessions({ studyDays });
      setSuccess('Schedule updated and sessions regenerated successfully!');
      setTimeout(() => navigate('/schedule'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update schedule');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <><Header /><div style={{ textAlign: 'center', padding: 80, color: '#666' }}>Loading your preferences...</div></>;

  return (
    <>
      <Header />

      <div className="dash-header">
        <p>Settings</p>
        <h1>Edit Schedule</h1>
        <span>Update your study preferences — sessions will be regenerated automatically</span>
      </div>

      <div className="page-wrap" style={{ paddingTop: 36 }}>
        <div className="form-card wide">

          {error   && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          {/* Warning */}
          <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 8, padding: '12px 16px', marginBottom: 24, fontSize: '0.85rem', color: '#92400e' }}>
            Warning: Saving will <strong>delete your current sessions</strong> and regenerate a new schedule based on the settings below.
          </div>

          {/* Study Time */}
          <div className="form-group">
            <label>Preferred Study Time</label>
            <div className="toggle-group">
              {TIMES.map(t => (
                <button key={t} type="button"
                  className={`toggle-btn ${studyTime === t ? 'active' : ''}`}
                  onClick={() => setStudyTime(t)}>{t}</button>
              ))}
            </div>
          </div>

          {/* Study Days */}
          <div className="form-group">
            <label>Study Days</label>
            <div className="toggle-group">
              {DAYS.map(d => (
                <button key={d} type="button"
                  className={`toggle-btn ${studyDays.includes(d) ? 'active' : ''}`}
                  onClick={() => toggleDay(d)}>{d}</button>
              ))}
            </div>
          </div>

          {/* Session + Break */}
          <div className="form-row">
            <div className="form-group">
              <label>Session Length</label>
              <select value={sessionLen} onChange={e => setSessionLen(e.target.value)}>
                {SESSION_LENGTHS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Break Between Sessions</label>
              <select value={breakLen} onChange={e => setBreakLen(e.target.value)}>
                {BREAK_LENGTHS.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>

          {/* Learning Style */}
          <div className="form-group">
            <label>Learning Style</label>
            <select value={learningStyle} onChange={e => setLearningStyle(e.target.value)}>
              {STYLES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          {/* Preview */}
          <div style={{ background: '#f4f6fb', border: '1px solid #e2e6f0', borderRadius: 8, padding: '14px 16px', marginBottom: 24, fontSize: '0.85rem', color: '#444' }}>
            <strong style={{ color: '#4f46e5' }}>New schedule will use:</strong>
            <ul style={{ paddingLeft: 18, marginTop: 8, lineHeight: 2 }}>
              <li>Days: <strong>{studyDays.join(', ') || 'None'}</strong></li>
              <li>Time: <strong>{studyTime}</strong></li>
              <li>Session length: <strong>{sessionLen}</strong></li>
              <li>Break: <strong>{breakLen}</strong></li>
              <li>Style: <strong>{learningStyle}</strong></li>
            </ul>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/schedule')}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving & Regenerating...' : 'Save & Regenerate Schedule'}
            </button>
          </div>

        </div>
      </div>

      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
