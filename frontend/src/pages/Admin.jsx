import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money, toArray } from '../api.js';
import { StatusBadge } from '../components/ListingCard.jsx';
import { Empty, ErrorMsg, Loading, useToast } from '../components/Feedback.jsx';

export default function Admin() {
  const notify = useToast();
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [u, l] = await Promise.all([api('/users'), api('/listings')]);
      setUsers(toArray(u)); setListings(toArray(l));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const remove = async (l) => {
    if (!window.confirm('Remove “' + l.title + '” for breaking the rules?')) return;
    try { await api('/listings/' + l._id, { method: 'DELETE' }); notify('Listing removed.'); load(); }
    catch (err) { setError(err.message); }
  };

  if (loading) return <Loading />;
  return (
    <>
      <h1>Admin</h1>
      <ErrorMsg message={error} />
      <h2>Users ({users.length})</h2>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '–'}</td></tr>
        ))}</tbody>
      </table></div>

      <h2>All listings ({listings.length})</h2>
      {listings.length === 0 ? <Empty>No listings yet.</Empty> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Item</th><th>Seller</th><th>Price</th><th>Quantity</th><th>Status</th><th></th></tr></thead>
          <tbody>{listings.map((l) => (
            <tr key={l._id}>
              <td><Link to={'/listings/' + l._id}>{l.title}</Link></td>
              <td>{l.seller?.name || '–'}</td>
              <td>{money(l.price)}</td>
              <td>{l.quantity ?? 1}</td>
              <td><StatusBadge status={l.status} /></td>
              <td><button className="btn danger small" onClick={() => remove(l)}>Remove</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}