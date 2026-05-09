import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSocket } from '../context/useSocket';
import { clearAuthSession, getToken, getUserName } from '../utils/authStorage';

const Navbar = () => {
  const navigate = useNavigate();
  const token = getToken();
  const name = getUserName();
  const { activeUsers } = useSocket();

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  return (
    <nav className="navbar container">
      <Link to="/" className="brand-lockup" aria-label="SkillExchange home">
        <span className="brand-mark">SE</span>
        <span>SkillExchange</span>
      </Link>
      
      <div className="nav-links">
        {token ? (
          <>
            <span className="nav-user">Hello, {name}</span>
            {/* <span className="online-pill"> */}
              {/* <span className="presence-dot" />
              {activeUsers.length} active */}
            {/* </span> */}
            <NavLink to="/explore" className="nav-link">Explore</NavLink>
            <NavLink to="/dashboard" className="nav-link">My Profile</NavLink>
            <NavLink to="/chats" className="nav-link">Chats</NavLink>
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/explore" className="nav-link">Explore</NavLink>
            <NavLink to="/login" className="nav-link">Login</NavLink>
            <Link to="/register" className="btn btn-primary nav-cta">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
