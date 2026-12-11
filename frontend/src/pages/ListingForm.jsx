import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, uploadImage } from '../api.js';
import { CATEGORIES, CONDITIONS } from './Browse.jsx';
import { ErrorMsg, Loading, useToast } from '../components/Feedback.jsx';

const empty = { title: '', description: '', price: '', quantity: 1, category: 'books', condition: 'good', imageUrl: '' };
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

export default function ListingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [inputKey, setInputKey] = useState(0);
  const [loading, setLoading] = useState(!!id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api('/listings/' + id)
      .then((l) => setForm({
        ...empty,
        ...l,
        price: l.price,
        quantity: l.quantity ?? 1,
        imageUrl: l.imageUrl || '',
        description: l.description || '',
      }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!TYPES.includes(f.type)) {
      setError('Choose a JPG, PNG or WebP image.');
      setInputKey((k) => k + 1);
      return;
    }
    if (f.size > MAX_SIZE) {
      setError('The image must be 5 MB or smaller.');
      setInputKey((k) => k + 1);
      return;
    }
    setError('');
    setFile(f);
  };

  const removeImage = () => {
    setFile(null);
    setForm({ ...form, imageUrl: '' });
    setInputKey((k) => k + 1);
  };

  const shown = file ? preview : form.imageUrl;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      let imageUrl = form.imageUrl;

      // CHANGED (2/3): a photo is required, so stop here if there is none
      if (!file && !imageUrl) {
        setError('A photo is required.');
        return; // the finally block below resets busy
      }

      if (file) imageUrl = (await uploadImage(file)).imageUrl;
      const body = {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
        category: form.category,
        condition: form.condition,
        imageUrl,
      };
      const saved = await api(id ? '/listings/' + id : '/listings', { method: id ? 'PUT' : 'POST', body });
      notify(id ? 'Listing updated.' : 'Listing posted.');
      const newId = id || saved?._id || saved?.listing?._id;
      navigate(newId ? '/listings/' + newId : '/my-listings');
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
      <div className="row">
        <label className="grow">Price (EGP)
          <input type="number" min="0" required value={form.price} onChange={set('price')} />
        </label>
        <label className="grow">Quantity
          <input type="number" min={id ? 0 : 1} step="1" required value={form.quantity} onChange={set('quantity')} />
        </label>
      </div>
      <div className="row">
        <label className="grow">Category
          <select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="grow">Condition
          <select value={form.condition} onChange={set('condition')}>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
      </div>

      {/* CHANGED (1/3): label says required, and the file input is required until a photo exists */}
      <label>Photo (required, JPG, PNG or WebP, up to 5 MB)
        <input
          key={inputKey}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={pick}
          required={!file && !form.imageUrl}
        />
      </label>
      {shown && (
        <div className="preview">
          <img src={shown} alt="Preview" />
          <button type="button" className="btn ghost small" onClick={removeImage}>Remove photo</button>
        </div>
      )}
      <ErrorMsg message={error} />
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Post listing'}</button>
    </form>
  );
}