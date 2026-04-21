import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { FAKE_USER, FAKE_AI_ANALYSIS } from '../fakeData';

const TREND_COLORS = { up: '#10b981', down: '#dc2626', flat: '#d97706' };
const TREND_LABELS = { up: 'Improving', down: 'Needs Attention', flat: 'Stable' };

export default function Analysis() {
  const a = FAKE_AI_ANALYSIS;

  return (
    <>
      <Header />

      <div className="dash-header">
        <p>AI Analysis Report</p>
        <h1>{FAKE_USER.firstName} {FAKE_USER.lastName}</h1>
        <span>Generated for: {FAKE_USER.goal} &nbsp;·&nbsp; Target: {new Date(FAKE_USER.targetDate).toLocaleDateString()}</span>
      </div>

      <section className="section alt">
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#4f46e5' }}>{a.overallScore}%</div>
            <div className="stat-label">Overall Study Score</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#10b981' }}>{a.studyStreak}</div>
            <div className="stat-label">Day Streak</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#f59e0b' }}>{a.totalHoursStudied}h</div>
            <div className="stat-label">Total Hours Studied</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#a855f7' }}>{a.estimatedReadiness}%</div>
            <div className="stat-label">Exam Readiness</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="two-col">

          <div className="panel">
            <h3>Subject Performance</h3>
            {a.subjectInsights.map(s => (
              <div key={s.subject} style={{ marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.subject}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: TREND_COLORS[s.trend], background: s.trend === 'up' ? '#d1fae5' : s.trend === 'down' ? '#fee2e2' : '#fef3c7', padding: '2px 8px', borderRadius: 20 }}>
                      {TREND_LABELS[s.trend]}
                    </span>
                    <span style={{ fontWeight: 700, color: '#4f46e5' }}>{s.score}%</span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${s.score}%`, background: s.score >= 70 ? '#10b981' : s.score >= 50 ? '#f59e0b' : '#dc2626' }} />
                </div>
                <p style={{ fontSize: '0.78rem', color: '#666', marginTop: 5 }}>{s.tip}</p>
              </div>
            ))}
          </div>

          <div>
            <div className="panel" style={{ marginBottom: 20 }}>
              <h3>Strengths</h3>
              {a.strengths.map(s => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f3f4f6', fontSize: '0.88rem' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', flexShrink: 0 }} />
                  <span style={{ fontWeight: 600 }}>{s}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: '#10b981', fontWeight: 700 }}>Strong</span>
                </div>
              ))}
            </div>

            <div className="panel">
              <h3>Needs Attention</h3>
              {a.needsAttention.map(s => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f3f4f6', fontSize: '0.88rem' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#dc2626', flexShrink: 0 }} />
                  <span style={{ fontWeight: 600 }}>{s}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: '#dc2626', fontWeight: 700 }}>Review</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      <section className="section alt">
        <h2>Weekly Study Hours</h2>
        <p className="section-sub">Hours studied per week over the past month.</p>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 140, padding: '0 8px' }}>
          {a.weeklyTrend.map(w => (
            <div key={w.week} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4f46e5' }}>{w.hours}h</span>
              <div style={{ width: '100%', background: '#4f46e5', borderRadius: '4px 4px 0 0', height: `${(w.hours / 16) * 100}px`, transition: 'height 0.4s ease' }} />
              <span style={{ fontSize: '0.72rem', color: '#888', textAlign: 'center' }}>{w.week}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>AI Recommendations</h2>
        <p className="section-sub">Personalized suggestions based on your study patterns.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {a.recommendations.map((rec, i) => (
            <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', background: '#fff', border: '1px solid #e2e6f0', borderRadius: 10, padding: '14px 18px' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#eef2ff', color: '#4f46e5', fontWeight: 800, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {i + 1}
              </div>
              <p style={{ fontSize: '0.9rem', color: '#333', lineHeight: 1.6 }}>{rec}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section alt">
        <h2>Study Profile Summary</h2>
        <p className="section-sub">Your configured study preferences.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            ['Goal',           FAKE_USER.goal],
            ['Level',          FAKE_USER.level],
            ['Hours Per Day',  FAKE_USER.hoursPerDay],
            ['Study Time',     FAKE_USER.studyTime],
            ['Study Days',     FAKE_USER.studyDays.join(', ')],
            ['Session Length', FAKE_USER.sessionLen],
            ['Learning Style', FAKE_USER.learningStyle],
            ['Target Date',    new Date(FAKE_USER.targetDate).toLocaleDateString()],
          ].map(([label, value]) => (
            <div key={label} style={{ background: '#fff', border: '1px solid #e2e6f0', borderRadius: 10, padding: '16px 18px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{label}</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#1a1a2e' }}>{value}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link to="/dashboard" className="btn btn-secondary">Back to Dashboard</Link>
          <Link to="/schedule" className="btn btn-primary">View Full Schedule</Link>
        </div>
      </section>

      <footer><p>2026 StudyAI</p></footer>
    </>
  );
}
