import { Link } from 'react-router-dom';
import Header from '../components/Header';

const FEATURES = [
  { title: 'AI-Powered Planning', desc: 'Generates a study schedule based on your goals, deadlines, and learning pace.' },
  { title: 'Smart Scheduling', desc: 'Adapts your timetable based on subject priority and available time.' },
  { title: 'Progress Tracking', desc: 'Visual dashboards show exactly where you stand and what needs attention.' },
  { title: 'Goal Management', desc: 'Set short and long-term goals broken into daily, actionable sessions.' },
];

const HOW = [
  { num: '01', title: 'Create an Account', desc: 'Register and set up your study profile with goals and target dates.' },
  { num: '02', title: 'Add Your Subjects', desc: 'List the subjects you need to cover and set their priority and difficulty.' },
  { num: '03', title: 'Get Your Plan', desc: 'The system generates a full study schedule optimized for your success.' },
];

export default function Home() {
  return (
    <>
      <Header />

      <div className="hero">
        <div className="hero-badge">AI-Powered Learning</div>
        <h1>Smart Study Planning and<br />Productivity Management</h1>
        <p>Build a personalized study schedule, track your progress, and stay focused — all in one place.</p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn btn-secondary">Sign In</Link>
        </div>
      </div>

      <section className="section alt">
        <div className="container">
          <h2>Everything You Need</h2>
          <p className="section-sub">Four tools working together to maximize your study efficiency.</p>
          <div className="feature-grid">
            {FEATURES.map(f => (
              <div className="feature-card" key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>How It Works</h2>
          <p className="section-sub">Three steps to your personalized study plan.</p>
          <div className="feature-grid">
            {HOW.map(h => (
              <div className="feature-card" key={h.num}>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: '#c7d2fe', marginBottom: 10 }}>{h.num}</div>
                <h3>{h.title}</h3>
                <p>{h.desc}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link to="/register" className="btn btn-primary">Start Now</Link>
          </div>
        </div>
      </section>

      <footer><p>2026 StudyAI — Smart AI-Based Study Planning and Productivity Management System</p></footer>
    </>
  );
}
