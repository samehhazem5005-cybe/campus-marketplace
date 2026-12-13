import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, idOf, toArray } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import ListingCard from '../components/ListingCard.jsx';
import { Empty, ErrorMsg, Loading } from '../components/Feedback.jsx';

export const CATEGORIES = ['books', 'electronics', 'lab-equipment', 'notes', 'other'];
export const CONDITIONS = ['new', 'like-new', 'good', 'fair'];

function RoleBanner() {
  const { user, isAdmin } = useAuth();
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    if (!user) { setCounts(null); return; }
    Promise.all([
      api('/listings/mine').then((d) => toArray(d).length).catch(() => 0),
      api('/reservations/mine').then((d) => toArray(d).length).catch(() => 0),
    ]).then(([selling, buying]) => setCounts({ selling, buying }));
  }, [user]);

  if (!user) {
    return (
      <div className="role-banner">
        <span>Browsing as a guest. <Link to="/login">Log in</Link> to sell or reserve items.</span>
      </div>
    );
  }

  return (
    <div className="role-banner">
      <strong>{user.name}</strong>
      <span className="badge role">{isAdmin ? 'Admin' : 'Student'}</span>
      {counts && counts.selling > 0 && (
        <Link className="chip" to="/my-listings">Seller · {counts.selling} {counts.selling === 1 ? 'listing' : 'listings'}</Link>
      )}
      {counts && counts.buying > 0 && (
        <Link className="chip buyer" to="/my-reservations">Buyer · {counts.buying} {counts.buying === 1 ? 'reservation' : 'reservations'}</Link>
      )}
      {counts && counts.selling === 0 && counts.buying === 0 && (
        <span className="muted">You are not selling or reserving anything yet. <Link to="/listings/new">Sell an item</Link> or reserve one below.</span>
      )}
    </div>
  );
}

export default function Browse() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({ search: '', category: '', condition: '', minPrice: '', maxPrice: '', sort: 'newest', status: 'available' });
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true); setError('');
      const q = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => v !== '' && q.set(k, v));
      try { setListings(toArray(await api(`/listings?${q}`))); }
      catch (err) { setError(err.message); }
      finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [filters]);

  return (
    <>
      <h1>What’s for sale on campus</h1>
      <RoleBanner />
      <div className="filters panel">
        <input placeholder="Search textbooks, calculators, laptops…" value={filters.search} onChange={set('search')} aria-label="Search" />
        <select value={filters.category} onChange={set('category')} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={filters.condition} onChange={set('condition')} aria-label="Condition">
          <option value="">Any condition</option>
          {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="number" min="0" placeholder="Min price" value={filters.minPrice} onChange={set('minPrice')} aria-label="Minimum price" />
        <input type="number" min="0" placeholder="Max price" value={filters.maxPrice} onChange={set('maxPrice')} aria-label="Maximum price" />
        <select value={filters.sort} onChange={set('sort')} aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <label className="check">
          <input type="checkbox" checked={filters.status === 'available'} onChange={(e) => setFilters({ ...filters, status: e.target.checked ? 'available' : '' })} />
          Show available items only
        </label>
      </div>
      <ErrorMsg message={error} />
      {!loading && !error && <p className="muted result-count">{listings.length} {listings.length === 1 ? 'item' : 'items'} found</p>}
      {loading ? <Loading /> : error ? null : listings.length === 0
        ? <Empty>No listings match those filters. Try clearing some, or post the item yourself.</Empty>
        : <div className="grid">{listings.map((l) => (
            <ListingCard key={l._id} listing={l} mine={!!user && idOf(l.seller) === (user._id || user.id)} />
          ))}</div>}
    </>
  );
}