import { Link } from 'react-router-dom';
import { money } from '../api.js';

export const StatusBadge = ({ status }) => <span className={`badge ${status}`}>{status}</span>;

export default function ListingCard({ listing }) {
  return (
    <Link to={`/listings/${listing._id}`} className="card listing">
      <div className="thumb">
        {listing.imageUrl
          ? <img src={listing.imageUrl} alt={listing.title} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          : <span>{listing.category}</span>}
      </div>
      <div className="card-body">
        <div className="row between">
          <strong className="price">{money(listing.price)}</strong>
          <StatusBadge status={listing.status} />
        </div>
        <h3>{listing.title}</h3>
        <p className="muted">{listing.category} · {listing.condition}</p>
      </div>
    </Link>
  );
}
