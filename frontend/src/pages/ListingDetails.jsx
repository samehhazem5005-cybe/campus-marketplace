import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, idOf, imagesOf, money } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { StatusBadge } from '../components/ListingCard.jsx';
import ImageGallery from '../components/ImageGallery.jsx';
import { ErrorMsg, Loading, useToast } from '../components/Feedback.jsx';

export default function ListingDetails() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  // reload when the listing or the login state changes (the phone number is only sent to logged-in users)
  useEffect(() => {
    setLoading(true);
    api('/listings/' + id).then(setListing).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [id, user]);

  if (loading) return <Loading />;
  if (!listing) return <ErrorMsg message={error || 'Listing not found.'} />;

  const qty = listing.quantity ?? 1;
  const isOwner = user && idOf(listing.seller) === (user._id || user.id);
  const canManage = isOwner || isAdmin;
  const canReserve = listing.status === 'available' && qty > 0;

  const reserve = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await api('/reservations', { method: 'POST', body: { listing: listing._id, message: message.trim() } });
      notify('Request sent. The seller will accept or reject it.');
      navigate('/my-reservations');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!window.confirm('Delete this listing? This can’t be undone.')) return;
    try {
      await api('/listings/' + listing._id, { method: 'DELETE' });
      notify('Listing deleted.');
      navigate('/');
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="details">
      <ImageGallery images={imagesOf(listing)} alt={listing.title} fallback={listing.category} />
      <section className="panel">
        <div className="row between"><h1>{listing.title}</h1><StatusBadge status={listing.status} /></div>
        <p className="price big">{money(listing.price)}</p>
        <p className="muted">{listing.category} · {listing.condition} · sold by {listing.seller?.name || 'a student'}</p>
        <p><strong>{qty > 0 ? 'Quantity available: ' + qty : 'Out of stock'}</strong></p>
        <p className="description">{listing.description || 'The seller didn’t add a description.'}</p>

        {/* Seller phone number: shown only to a logged-in buyer, never to guests and never to the seller on their own listing */}
        {!isOwner && (user ? (
          listing.phone && (
            <div className="contact">
              <span className="contact-label">Seller’s phone</span>
              <strong className="contact-number">{listing.phone}</strong>
            </div>
          )
        ) : (
          <p className="contact muted"><Link to="/login" state={{ from: '/listings/' + id }}>Log in</Link> to see the seller’s phone number.</p>
        ))}

        <ErrorMsg message={error} />

        {canManage && (
          <div className="row">
            <Link className="btn ghost" to={'/listings/' + listing._id + '/edit'}>Edit</Link>
            <button className="btn danger" onClick={remove}>Delete</button>
          </div>
        )}

        {!isOwner && canReserve && (user ? (
          <form onSubmit={reserve}>
            <label>Message to the seller (optional)
              <textarea rows={3} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="When and where can you meet?" />
            </label>
            <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Reserve this item'}</button>
          </form>
        ) : <p className="muted"><Link to="/login" state={{ from: '/listings/' + id }}>Log in</Link> to reserve this item.</p>)}
        {!isOwner && !canReserve && (
          <p className="muted">{qty < 1 ? 'This item is out of stock.' : 'This item is ' + listing.status + ' and can’t be reserved right now.'}</p>
        )}
      </section>
    </div>
  );
}