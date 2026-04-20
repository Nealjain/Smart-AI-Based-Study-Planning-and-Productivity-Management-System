import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import StepsIndicator from '../components/StepsIndicator';
import { updateProfile } from '../api';

export default function Step1() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    goal: '', level: '', hoursPerDay: '', startDate: '', targetDate: '', notes: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await updateProfile(form);
      navigate('/step2');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="page-wrap">
        <StepsIndicator current={1} />
        <div className="form-card">
          <div className="step-tag">Step 1 of 3</div>
          <h2>Study Profile</h2>
          <p className="card-sub">Tell us about your study goals so we can build your plan.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>What are you studying for?</label>
              <input
                value={form.goal}
                onChange={e => set('goal', e.target.value)}
                placeholder="e.g. Final exams, AWS Certification, IELTS"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Education Level</label>
                <select value={form.level} onChange={e => set('level', e.target.value)} required>
                  <option value="">Select</option>
                  <option>High School</option>
                  <option>Undergraduate</option>
                  <option>Postgraduate</option>
                  <option>Professional</option>
                  <option>Self-Learning</option>
                </select>
              </div>
              <div className="form-group">
                <label>Study hours per day</label>
                <select value={form.hoursPerDay} onChange={e => set('hoursPerDay', e.target.value)} required>
                  <option value="">Select</option>
                  <option>1 - 2 hours</option>
                  <option>3 - 4 hours</option>
                  <option>5 - 6 hours</option>
                  <option>7+ hours</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Start Date</label>
                <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Target Date</label>
                <input type="date" value={form.targetDate} onChange={e => set('targetDate', e.target.value)} required />
              </div>
            </div>

            <div className="form-group">
              <label>Additional Notes (optional)</label>
              <textarea
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                placeholder="e.g. I struggle with math, prefer morning sessions"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Saving...' : 'Continue to Step 2'}
            </button>
          </form>
        </div>
      </div>
      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
