import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIES, CONDITIONS } from './Browse.jsx';
import { ErrorMsg, Loading, useToast } from '../components/Feedback.jsx';

const empty = { title: '', description: '', price: '', category: 'books', condition: 'good', imageUrl: '' };

export default function ListingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(!!id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api(`/listings/${id}`)
      .then((l) => setForm({ ...empty, ...l, price: l.price, imageUrl: l.imageUrl || '', description: l.description || '' }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    const body = {
      title: form.title.trim(), description: form.description.trim(), price: Number(form.price),
      category: form.category, condition: form.condition, imageUrl: form.imageUrl.trim(),
    };
    try {
      const saved = await api(id ? `/listings/${id}` : '/listings', { method: id ? 'PUT' : 'POST', body });
      notify(id ? 'Listing updated.' : 'Listing posted.');
      const newId = id || saved?._id || saved?.listing?._id;
      navigate(newId ? `/listings/${newId}` : '/my-listings');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  if (loading) return <Loading />;
  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>{id ? 'Edit listing' : 'Sell an item'}</h1>
      <label>Title<input required maxLength={100} value={form.title} onChange={set('title')} /></label>
      <label>Description
        <textarea rows={4} maxLength={1000} value={form.description} onChange={set('description')} />
      </label>
      <label>Price (EGP)<input type="number" min="0" required value={form.price} onChange={set('price')} /></label>
      <div className="row">
        <label className="grow">Category
          <select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="grow">Condition
          <select value={form.condition} onChange={set('condition')}>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
      </div>
      <label>Image link (optional)<input type="url" placeholder="https://…" value={form.imageUrl} onChange={set('imageUrl')} /></label>
      <ErrorMsg message={error} />
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Post listing'}</button>
    </form>
  );
}
