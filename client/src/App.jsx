import { Link, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Browse from './pages/Browse';
import Login from './pages/Login';

export default function App() {
  const { user, logout } = useAuth();

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 16 }}>
      <nav style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <Link to="/">Browse</Link>
        {user ? (
          <>
            <span>Hi, {user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>

      <Routes>
        <Route path="/" element={<Browse />} />
        <Route path="/login" element={<Login />} />
        {/* TODO (frontend): Register, ListingDetails, MyListings, MyReservations, Admin */}
      </Routes>
    </div>
  );
}
