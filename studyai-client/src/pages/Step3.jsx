import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import StepsIndicator from '../components/StepsIndicator';
import { updateSchedule, generateSessions } from '../api';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIMES = ['Morning', 'Afternoon', 'Evening', 'Night'];
const SESSION_LENGTHS = ['30 minutes', '45 minutes', '1 hour', '1.5 hours', '2 hours'];
const BREAK_LENGTHS = ['5 minutes', '10 minutes', '15 minutes', '20 minutes', '30 minutes'];
const STYLES = ['Visual', 'Reading / Writing', 'Practice Problems', 'Mixed'];

export default function Step3() {
  const navigate = useNavigate();
  const [studyTime, setStudyTime] = useState('Morning');
  const [studyDays, setStudyDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [sessionLen, setSessionLen] = useState('1 hour');
  const [breakLen, setBreakLen] = useState('10 minutes');
  const [learningStyle, setLearningStyle] = useState('Mixed');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleDay = (d) =>
    setStudyDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const handleGenerate = async () => {
    if (studyDays.length === 0) { setError('Select at least one study day'); return; }
    setError('');
    setLoading(true);
    try {
      await updateSchedule({ studyTime, studyDays, sessionLen, breakLen, learningStyle });
      await generateSessions({ studyDays });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate schedule');
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="page-wrap">
        <StepsIndicator current={3} />
        <div className="form-card wide">
          <div className="step-tag">Step 3 of 3</div>
          <h2>Schedule Preferences</h2>
          <p className="card-sub">Set when and how you prefer to study.</p>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label>Preferred Study Time</label>
            <div className="toggle-group">
              {TIMES.map(t => (
                <button key={t} type="button" className={`toggle-btn ${studyTime === t ? 'active' : ''}`} onClick={() => setStudyTime(t)}>{t}</button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Study Days</label>
            <div className="toggle-group">
              {DAYS.map(d => (
                <button key={d} type="button" className={`toggle-btn ${studyDays.includes(d) ? 'active' : ''}`} onClick={() => toggleDay(d)}>{d}</button>
              ))}
            </div>
          </div>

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

          <div className="form-group">
            <label>Learning Style</label>
            <select value={learningStyle} onChange={e => setLearningStyle(e.target.value)}>
              {STYLES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div style={{ background: '#f4f6fb', border: '1px solid #e2e6f0', borderRadius: 8, padding: '14px 16px', marginBottom: 20, fontSize: '0.85rem', color: '#444' }}>
            <strong style={{ color: '#4f46e5' }}>AI will generate your schedule based on:</strong>
            <ul style={{ paddingLeft: 18, marginTop: 8, lineHeight: 2 }}>
              <li>Study days: <strong>{studyDays.join(', ') || 'None selected'}</strong></li>
              <li>Preferred time: <strong>{studyTime}</strong></li>
              <li>Session length: <strong>{sessionLen}</strong></li>
              <li>Subject priorities from Step 2</li>
            </ul>
          </div>

          <div className="form-actions">
            <Link to="/step2" className="btn btn-secondary">Back</Link>
            <button type="button" className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
              {loading ? 'Generating your plan...' : 'Generate My Plan'}
            </button>
          </div>
        </div>
      </div>
      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
