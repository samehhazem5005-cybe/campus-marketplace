import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useToast } from './Feedback.jsx';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();

  const handleLogout = () => {
    logout();
    notify('You’ve been logged out.');
    navigate('/');
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">Campus Marketplace</Link>
      <nav>
        <NavLink to="/" end>Browse</NavLink>
        {user ? (
          <>
            <NavLink to="/my-listings">My listings</NavLink>
            <NavLink to="/my-reservations">My reservations</NavLink>
            {isAdmin && <NavLink to="/admin">Admin</NavLink>}
            <Link to="/listings/new" className="btn small">Sell an item</Link>
            <button className="btn ghost small" onClick={handleLogout}>Log out ({user.name?.split(' ')[0]})</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <Link to="/register" className="btn small">Create account</Link>
          </>
        )}
      </nav>
    </header>
  );
}
