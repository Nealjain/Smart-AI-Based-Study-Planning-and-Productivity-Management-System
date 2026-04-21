import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const firstName = localStorage.getItem('firstName');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">StudyAI</Link>
        <nav className="nav">
          {token ? (
            <>
              <Link to="/dashboard" className={pathname === '/dashboard' ? 'active' : ''}>Dashboard</Link>
              <Link to="/schedule"  className={pathname === '/schedule'  ? 'active' : ''}>Schedule</Link>
              <Link to="/analysis"  className={pathname === '/analysis'  ? 'active' : ''}>AI Analysis</Link>
              <span style={{ fontSize: '0.85rem', color: '#4f46e5', fontWeight: 600 }}>Hi, {firstName}</span>
              <button className="btn btn-sm btn-secondary" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/"        className={pathname === '/'       ? 'active' : ''}>Home</Link>
              <Link to="/login"   className={pathname === '/login'  ? 'active' : ''}>Login</Link>
              <Link to="/register" className="btn btn-sm btn-primary">Get Started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
