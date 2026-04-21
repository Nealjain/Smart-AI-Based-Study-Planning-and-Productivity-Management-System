import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import StepsIndicator from '../components/StepsIndicator';
import { addSubject } from '../api';

const PRIORITIES   = ['High', 'Medium', 'Low'];
const DIFFICULTIES = ['Easy', 'Moderate', 'Hard', 'Very Hard'];
const WEEKLY_HOURS = ['1 - 2 hrs/week', '3 - 5 hrs/week', '6 - 8 hrs/week', '9+ hrs/week'];

const EMPTY = { name: '', priority: 'High', weeklyHours: '3 - 5 hrs/week', difficulty: 'Moderate', topics: '' };

export default function Step2() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [form, setForm]         = useState(EMPTY);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addSubjectToList = () => {
    if (!form.name.trim()) { setError('Enter a subject name'); return; }
    if (subjects.find(s => s.name === form.name.trim())) { setError('Subject already added'); return; }
    setError('');
    setSubjects(prev => [...prev, { ...form, name: form.name.trim() }]);
    setForm(EMPTY);
  };

  const removeSubject = (name) => setSubjects(prev => prev.filter(s => s.name !== name));

  const handleContinue = async () => {
    if (subjects.length === 0) { setError('Add at least one subject'); return; }
    setError('');
    setLoading(true);
    try {
      for (const sub of subjects) {
        await addSubject(sub);
      }
      navigate('/step3');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save subjects');
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="page-wrap">
        <StepsIndicator current={2} />
        <div className="form-card wide">
          <div className="step-tag">Step 2 of 3</div>
          <h2>Your Subjects</h2>
          <p className="card-sub">Configure each subject fully before adding it.</p>
          {error && <div className="alert alert-error">{error}</div>}

          {/* Add subject form */}
          <div style={{ background: '#f9fafb', border: '1px solid #e2e6f0', borderRadius: 10, padding: '18px 16px', marginBottom: 20 }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 14, color: '#4f46e5' }}>Configure New Subject</p>

            <div className="form-group">
              <label>Subject Name</label>
              <div className="tag-input-row">
                <input
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSubjectToList())}
                  placeholder="e.g. Mathematics"
                />
                <button type="button" onClick={addSubjectToList} style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 7, padding: '0 18px', fontSize: '1.1rem', cursor: 'pointer' }}>+</button>
              </div>
            </div>

            <div className="form-group">
              <label>Priority</label>
              <div className="toggle-group">
                {PRIORITIES.map(p => (
                  <button key={p} type="button"
                    className={`toggle-btn ${form.priority === p ? 'active' : ''}`}
                    onClick={() => set('priority', p)}>{p}</button>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Weekly Hours</label>
                <select value={form.weeklyHours} onChange={e => set('weeklyHours', e.target.value)}>
                  {WEEKLY_HOURS.map(h => <option key={h}>{h}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Difficulty</label>
                <select value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                  {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Key Topics (comma separated)</label>
              <textarea
                value={form.topics}
                onChange={e => set('topics', e.target.value)}
                placeholder="e.g. Calculus, Linear Algebra, Probability"
              />
            </div>
          </div>

          {/* Added subjects list */}
          {subjects.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 10 }}>Added Subjects ({subjects.length})</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {subjects.map(s => (
                  <div key={s.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', border: '1px solid #e2e6f0', borderRadius: 8, padding: '10px 14px' }}>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{s.name}</span>
                      <span style={{ marginLeft: 10, fontSize: '0.78rem', color: '#666' }}>
                        {s.priority} · {s.difficulty} · {s.weeklyHours}
                        {s.topics && <> · <em>{s.topics}</em></>}
                      </span>
                    </div>
                    <button
                      onClick={() => removeSubject(s.name)}
                      style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '1rem', fontWeight: 700 }}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="form-actions">
            <Link to="/step1" className="btn btn-secondary">Back</Link>
            <button type="button" className="btn btn-primary" onClick={handleContinue} disabled={loading || subjects.length === 0}>
              {loading ? 'Saving...' : `Continue to Step 3 (${subjects.length} subject${subjects.length !== 1 ? 's' : ''})`}
            </button>
          </div>
        </div>
      </div>
      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
