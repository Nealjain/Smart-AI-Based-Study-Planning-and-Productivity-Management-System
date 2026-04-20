import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import StepsIndicator from '../components/StepsIndicator';
import { addSubject } from '../api';

const PRIORITIES = ['High', 'Medium', 'Low'];
const DIFFICULTIES = ['Easy', 'Moderate', 'Hard', 'Very Hard'];
const WEEKLY_HOURS = ['1 - 2 hrs/week', '3 - 5 hrs/week', '6 - 8 hrs/week', '9+ hrs/week'];

export default function Step2() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState('High');
  const [weeklyHours, setWeeklyHours] = useState('3 - 5 hrs/week');
  const [difficulty, setDifficulty] = useState('Moderate');
  const [topics, setTopics] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const addTag = () => {
    const val = input.trim();
    if (val && !subjects.find(s => s.name === val)) {
      setSubjects(prev => [...prev, { name: val, priority, weeklyHours, difficulty, topics }]);
      setInput('');
    }
  };

  const removeSubject = (name) => setSubjects(prev => prev.filter(s => s.name !== name));

  const handleContinue = async () => {
    if (subjects.length === 0) {
      setError('Add at least one subject');
      return;
    }
    setError('');
    setLoading(true);
    try {
      for (const subject of subjects) {
        await addSubject(subject);
      }
      navigate('/step3');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save subjects');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="page-wrap">
        <StepsIndicator current={2} />
        <div className="form-card">
          <div className="step-tag">Step 2 of 3</div>
          <h2>Your Subjects</h2>
          <p className="card-sub">Add the subjects you need to study and configure each one.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label>Add Subject</label>
            <div className="tag-input-row">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="e.g. Mathematics"
              />
              <button type="button" onClick={addTag}>+</button>
            </div>
          </div>

          {subjects.length > 0 && (
            <div className="form-group">
              <label>Added Subjects</label>
              <div className="tag-list">
                {subjects.map(s => (
                  <div className="tag" key={s.name}>
                    {s.name}
                    <button className="tag-remove" onClick={() => removeSubject(s.name)}>x</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ borderTop: '1px solid #e2e6f0', paddingTop: 18, marginTop: 4 }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 14 }}>
              Default settings for new subjects:
            </p>

            <div className="form-group">
              <label>Priority</label>
              <div className="toggle-group">
                {PRIORITIES.map(p => (
                  <button
                    key={p}
                    type="button"
                    className={`toggle-btn ${priority === p ? 'active' : ''}`}
                    onClick={() => setPriority(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Weekly Hours</label>
                <select value={weeklyHours} onChange={e => setWeeklyHours(e.target.value)}>
                  {WEEKLY_HOURS.map(h => <option key={h}>{h}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Difficulty</label>
                <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
                  {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Key Topics (comma separated)</label>
              <textarea
                value={topics}
                onChange={e => setTopics(e.target.value)}
                placeholder="e.g. Algebra, Calculus, Trigonometry"
              />
            </div>
          </div>

          <div className="form-actions">
            <Link to="/step1" className="btn btn-secondary">Back</Link>
            <button type="button" className="btn btn-primary" onClick={handleContinue} disabled={loading}>
              {loading ? 'Saving...' : 'Continue to Step 3'}
            </button>
          </div>
        </div>
      </div>
      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
