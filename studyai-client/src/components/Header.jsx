import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">StudyAI</Link>
        <nav className="nav">
          <Link to="/" className={pathname === '/' ? 'active' : ''}>Home</Link>
          {userId ? (
            <>
              <Link to="/step1" className={pathname.startsWith('/step') ? 'active' : ''}>Setup</Link>
              <Link to={`/dashboard`} className={pathname === '/dashboard' ? 'active' : ''}>Dashboard</Link>
              <Link to="/schedule" className={pathname === '/schedule' ? 'active' : ''}>Schedule</Link>
              <button className="btn btn-sm btn-secondary" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className={pathname === '/login' ? 'active' : ''}>Login</Link>
              <Link to="/register" className="btn btn-sm btn-primary">Get Started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
