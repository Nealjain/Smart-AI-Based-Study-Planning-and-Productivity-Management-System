import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getMe, getSubjects, getSessions, getGroqAnalysis, getAnalysisHistory } from '../api';

export default function Analysis() {
  const navigate = useNavigate();
  const [user, setUser]         = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [analysis, setAnalysis] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError]   = useState('');
  const [history, setHistory]   = useState([]);

  useEffect(() => {
    Promise.all([getMe(), getSubjects(), getSessions(), getAnalysisHistory()])
      .then(([uRes, subRes, sesRes, histRes]) => {
        setUser(uRes.data);
        setSubjects(subRes.data);
        setSessions(sesRes.data);
        setHistory(histRes.data);
      })
      .catch(err => { if (err.response?.status === 401) navigate('/login'); })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleAnalyse = async () => {
    setAiLoading(true);
    setAiError('');
    setAnalysis('');
    try {
      const { data } = await getGroqAnalysis();
      setAnalysis(data.analysis || '');
      // Refresh history
      const h = await getAnalysisHistory();
      setHistory(h.data);
    } catch (err) {
      setAiError(err.response?.data?.error || 'Failed to get AI analysis');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <><Header /><div style={{ textAlign: 'center', padding: 80, color: '#666' }}>Loading...</div></>;
  if (!user) return null;

  const done         = sessions.filter(s => s.status === 'done').length;
  const total        = sessions.length;
  const overallScore = total ? Math.round((done / total) * 100) : 0;
  const daysLeft     = user.targetDate
    ? Math.max(0, Math.ceil((new Date(user.targetDate) - new Date()) / 86400000))
    : null;

  return (
    <>
      <Header />

      <div className="dash-header">
        <p>AI Analysis</p>
        <h1>{user.firstName} {user.lastName}</h1>
        <span>
          {user.goal || '—'} &nbsp;·&nbsp;
          {done}/{total} sessions done &nbsp;·&nbsp;
          {daysLeft !== null ? `${daysLeft} days left` : 'No target date'}
        </span>
      </div>

      {/* Quick stats */}
      <section className="section alt">
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#4f46e5' }}>{overallScore}%</div>
            <div className="stat-label">Overall Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#10b981' }}>{done}</div>
            <div className="stat-label">Sessions Done</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#f59e0b' }}>{total - done}</div>
            <div className="stat-label">Sessions Remaining</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#a855f7' }}>{subjects.length}</div>
            <div className="stat-label">Subjects</div>
          </div>
        </div>
      </section>

      {/* Generate button + result */}
      <section className="section">
        <h2>AI Study Analysis</h2>
        <p className="section-sub">Powered by Groq AI — reads your live data from MongoDB.</p>

        <div style={{ textAlign: 'center', margin: '28px 0' }}>
          <button
            onClick={handleAnalyse}
            disabled={aiLoading}
            style={{
              background: aiLoading ? '#a5b4fc' : '#4f46e5',
              color: '#fff', border: 'none', borderRadius: 10,
              padding: '16px 40px', fontSize: '1rem', fontWeight: 700,
              cursor: aiLoading ? 'not-allowed' : 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 10,
              fontFamily: 'inherit',
            }}
          >
            {aiLoading && (
              <span style={{ width: 18, height: 18, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
            )}
            {aiLoading ? 'Analysing...' : analysis ? 'Re-analyse' : 'Generate AI Analysis'}
          </button>
        </div>

        {aiError && <div className="alert alert-error">{aiError}</div>}

        {analysis && (
          <div style={{ background: '#fff', border: '1px solid #c7d2fe', borderLeft: '4px solid #4f46e5', borderRadius: 10, padding: '24px 28px', fontSize: '1rem', lineHeight: 1.8, color: '#1a1a2e', maxWidth: 720, margin: '0 auto 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontWeight: 700, color: '#4f46e5', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Latest Analysis</span>
            </div>
            <p style={{ margin: 0 }}>{analysis}</p>
          </div>
        )}

        {!analysis && !aiLoading && !aiError && (
          <div style={{ background: '#f9fafb', border: '1px dashed #c7d2fe', borderRadius: 10, padding: '36px 24px', textAlign: 'center', color: '#9ca3af', maxWidth: 500, margin: '0 auto' }}>
            <p style={{ fontWeight: 600, color: '#4f46e5', marginBottom: 4 }}>Ready to analyse</p>
            <p style={{ fontSize: '0.88rem' }}>Click the button above to get personalised AI feedback.</p>
          </div>
        )}
      </section>

      {/* History */}
      {history.length > 0 && (
        <section className="section alt">
          <h2>Previous Analyses</h2>
          <p className="section-sub">Your last {history.length} AI-generated analyses.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {history.map((h, i) => (
              <div key={h._id} style={{ background: '#fff', border: '1px solid #e2e6f0', borderRadius: 10, padding: '18px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ background: '#eef2ff', color: '#4f46e5', fontWeight: 800, fontSize: '0.78rem', padding: '3px 10px', borderRadius: 20 }}>
                      #{history.length - i}
                    </span>
                    <span style={{ fontSize: '0.82rem', color: '#666' }}>
                      {new Date(h.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: h.overallPct >= 70 ? '#10b981' : h.overallPct >= 40 ? '#d97706' : '#dc2626' }}>
                    {h.overallPct}% — {h.done}/{h.total} done
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', color: '#444', lineHeight: 1.7, margin: 0 }}>{h.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link to="/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
          <Link to="/schedule" className="btn btn-primary">View Schedule</Link>
        </div>
      </section>

      <footer><p>2026 StudyAI</p></footer>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
