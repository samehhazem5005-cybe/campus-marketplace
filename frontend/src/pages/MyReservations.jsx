import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, idOf, imagesOf, money, toArray } from '../api.js';
import { StatusBadge } from '../components/ListingCard.jsx';
import { Empty, ErrorMsg, Loading, useToast } from '../components/Feedback.jsx';

export default function MyReservations() {
  const notify = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () =>
    api('/reservations/mine').then((d) => setItems(toArray(d))).catch((e) => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const cancel = async (r) => {
    setError('');
    try {
      await api(`/reservations/${r._id}`, { method: 'PATCH', body: { status: 'cancelled' } });
      notify('Reservation cancelled.');
      load();
    } catch (err) { setError(err.message); }
  };

  if (loading) return <Loading />;
  return (
    <>
      <h1>My reservations</h1>
      <ErrorMsg message={error} />
      {items.length === 0 ? <Empty>You haven’t reserved anything yet. Browse listings to find something.</Empty> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Item</th><th>Price</th><th>Your message</th><th>Status</th><th></th></tr></thead>
          <tbody>{items.map((r) => (
            <tr key={r._id}>
              <td>
                <Link to={`/listings/${idOf(r.listing)}`} className="row nowrap">
                  {imagesOf(r.listing)[0] && <span className="mini media" style={{ '--img': `url("${imagesOf(r.listing)[0]}")` }}><img src={imagesOf(r.listing)[0]} alt="" /></span>}
                  {r.listing?.title || 'Listing'}
                </Link>
              </td>
              <td>{r.listing?.price != null ? money(r.listing.price) : '–'}</td>
              <td>{r.message || '–'}</td>
              <td><StatusBadge status={r.status} /></td>
              <td>{r.status === 'pending' && <button className="btn ghost small" onClick={() => cancel(r)}>Cancel</button>}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
