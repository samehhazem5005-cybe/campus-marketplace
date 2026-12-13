import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, idOf, imagesOf, money, toArray } from '../api.js';
import { StatusBadge } from '../components/ListingCard.jsx';
import { Empty, ErrorMsg, Loading, useToast } from '../components/Feedback.jsx';

export default function MyListings() {
  const notify = useToast();
  const [listings, setListings] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [l, r] = await Promise.all([api('/listings/mine'), api('/reservations/incoming')]);
      setListings(toArray(l)); setIncoming(toArray(r));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const act = async (fn, okMsg) => {
    setError('');
    try { await fn(); notify(okMsg); await load(); } catch (err) { setError(err.message); }
  };
  const respond = (r, status) =>
    act(() => api('/reservations/' + r._id, { method: 'PATCH', body: { status } }), 'Request ' + status + '.');
  const remove = (l) => {
    if (!window.confirm('Delete “' + l.title + '”?')) return;
    act(() => api('/listings/' + l._id, { method: 'DELETE' }), 'Listing deleted.');
  };

  if (loading) return <Loading />;
  const pending = incoming.filter((r) => r.status === 'pending');

  return (
    <>
      <div className="row between"><h1>My listings</h1><Link to="/listings/new" className="btn">Sell an item</Link></div>
      <ErrorMsg message={error} />

      <h2>Requests waiting for you ({pending.length})</h2>
      {pending.length === 0 ? <Empty>No pending requests.</Empty> : pending.map((r) => (
        <div key={r._id} className="panel row between">
          <div>
            <strong>{r.buyer?.name || 'A student'}</strong> wants <Link to={'/listings/' + idOf(r.listing)}>{r.listing?.title || 'your item'}</Link>
            <p className="muted">{r.message || 'No message.'}</p>
          </div>
          <div className="row">
            <button className="btn small" onClick={() => respond(r, 'accepted')}>Accept</button>
            <button className="btn ghost small" onClick={() => respond(r, 'rejected')}>Reject</button>
          </div>
        </div>
      ))}

      <h2>Your items</h2>
      {listings.length === 0 ? <Empty>You haven’t posted anything yet.</Empty> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Item</th><th>Price</th><th>Quantity</th><th>Status</th><th></th></tr></thead>
          <tbody>{listings.map((l) => (
            <tr key={l._id}>
              <td>
                <Link to={'/listings/' + l._id} className="row nowrap">
                  {imagesOf(l)[0] && <span className="mini media" style={{ '--img': `url("${imagesOf(l)[0]}")` }}><img src={imagesOf(l)[0]} alt="" /></span>}
                  {l.title}
                </Link>
              </td>
              <td>{money(l.price)}</td>
              <td>{l.quantity ?? 1}</td>
              <td><StatusBadge status={l.status} /></td>
              <td className="row">
                <Link className="btn ghost small" to={'/listings/' + l._id + '/edit'}>Edit</Link>
                <button className="btn danger small" onClick={() => remove(l)}>Delete</button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}