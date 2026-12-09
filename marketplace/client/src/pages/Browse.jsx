import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';

// Example page showing the pattern every page follows:
// call the API, show loading, show error, show data.
export default function Browse() {
  const [listings, setListings] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/listings', { params: { q, category, sort } })
      .then((res) => setListings(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [q, category, sort]);

  return (
    <div>
      <h2>Browse listings</h2>
      <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">All categories</option>
        <option value="books">Books</option>
        <option value="electronics">Electronics</option>
        <option value="lab-equipment">Lab equipment</option>
        <option value="notes">Notes</option>
        <option value="other">Other</option>
      </select>
      <select value={sort} onChange={(e) => setSort(e.target.value)}>
        <option value="newest">Newest</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
      </select>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {!loading && !error && listings.length === 0 && <p>No listings found.</p>}

      <ul>
        {listings.map((l) => (
          <li key={l._id}>
            <b>{l.title}</b> - {l.price} EGP ({l.condition}) by {l.seller?.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
