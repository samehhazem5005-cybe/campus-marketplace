import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, assetUrl, cleanPhone, imagesOf, isValidPhone, MAX_IMAGES, uploadImages } from '../api.js';
import { CATEGORIES, CONDITIONS } from './Browse.jsx';
import { ErrorMsg, Loading, useToast } from '../components/Feedback.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;
const empty = { title: '', description: '', price: '', quantity: 1, category: 'books', condition: 'good', phone: '' };

// Each photo in the form is either an already-uploaded one { url } or a new file { file, url: preview }
let nextKey = 0;
const makeKey = () => 'img' + nextKey++;

export default function ListingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [form, setForm] = useState(() => ({ ...empty, phone: localStorage.getItem('lastPhone') || '' }));
  const [photos, setPhotos] = useState([]);
  const [inputKey, setInputKey] = useState(0);
  const [loading, setLoading] = useState(!!id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const previews = useRef([]);   // object URLs to free when the page closes
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), []);

  useEffect(() => {
    if (!id) return;
    api('/listings/' + id)
      .then((l) => {
        setForm({
          ...empty, title: l.title, description: l.description || '', price: l.price,
          quantity: l.quantity ?? 1, category: l.category, condition: l.condition, phone: l.phone || '',
        });
        // keep the stored links (not the display URLs) so saving doesn't change them
        const stored = l.images?.length ? l.images : l.imageUrl ? [l.imageUrl] : [];
        setPhotos(stored.map((url) => ({ key: makeKey(), url, shown: assetUrl(url) })));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const addFiles = (e) => {
    const chosen = [...e.target.files];
    setInputKey((k) => k + 1);   // clears the file input so the same file can be picked again
    if (chosen.length === 0) return;

    const room = MAX_IMAGES - photos.length;
    if (room <= 0) return setError(`You can add up to ${MAX_IMAGES} photos.`);

    const bad = chosen.find((f) => !TYPES.includes(f.type));
    if (bad) return setError(`“${bad.name}” is not a JPG, PNG or WebP image.`);
    const big = chosen.find((f) => f.size > MAX_SIZE);
    if (big) return setError(`“${big.name}” is bigger than 5 MB.`);

    const accepted = chosen.slice(0, room);
    setError(chosen.length > room ? `Only ${MAX_IMAGES} photos are allowed, so ${chosen.length - room} were not added.` : '');
    const added = accepted.map((file) => {
      const shown = URL.createObjectURL(file);
      previews.current.push(shown);
      return { key: makeKey(), file, shown };
    });
    setPhotos((p) => [...p, ...added]);
  };

  const removePhoto = (key) => setPhotos((p) => p.filter((x) => x.key !== key));
  const makeCover = (key) => setPhotos((p) => { const f = p.find((x) => x.key === key); return [f, ...p.filter((x) => x.key !== key)]; });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (photos.length === 0) return setError('Add at least one photo.');
    if (!isValidPhone(form.phone)) return setError('Enter a valid phone number, for example 01012345678.');

    setBusy(true);
    try {
      // upload the new files (one request), then build the final ordered list of links
      const newOnes = photos.filter((p) => p.file);
      let uploaded = [];
      if (newOnes.length) uploaded = (await uploadImages(newOnes.map((p) => p.file))).imageUrls;
      if (uploaded.length !== newOnes.length) throw new Error('Some photos failed to upload. Please try again.');
      let u = 0;
      const images = photos.map((p) => (p.file ? uploaded[u++] : p.url));

      const body = {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
        category: form.category,
        condition: form.condition,
        phone: cleanPhone(form.phone),
        images,
      };
      const saved = await api(id ? '/listings/' + id : '/listings', { method: id ? 'PUT' : 'POST', body });
      localStorage.setItem('lastPhone', body.phone);   // pre-fills the next listing
      notify(id ? 'Listing updated.' : 'Listing posted.');
      const newId = id || saved?._id || saved?.listing?._id;
      navigate(newId ? '/listings/' + newId : '/my-listings');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  if (loading) return <Loading />;
  return (
    <form className="panel narrow wide" onSubmit={submit}>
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

      <label>Your phone number
        <input type="tel" required inputMode="tel" autoComplete="tel" placeholder="01012345678"
          title="Egyptian mobile (01012345678) or international (+441234567890)"
          value={form.phone} onChange={set('phone')} />
        <span className="hint">Only logged-in students can see it. Buyers use it to contact you.</span>
      </label>

      <div className="photos-field">
        <span className="field-label">Photos ({photos.length}/{MAX_IMAGES}) · JPG, PNG or WebP, up to 5 MB each</span>
        {photos.length < MAX_IMAGES && (
          <input key={inputKey} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={addFiles} />
        )}
        {photos.length > 0 && (
          <ul className="photo-list">
            {photos.map((p, i) => (
              <li key={p.key} className="photo-item">
                <div className="media photo-box" style={{ '--img': `url("${p.shown}")` }}>
                  <img src={p.shown} alt={`Photo ${i + 1}`} />
                  {i === 0 && <span className="cover-tag">Cover</span>}
                </div>
                <div className="row photo-actions">
                  {i !== 0 && <button type="button" className="btn ghost small" onClick={() => makeCover(p.key)}>Make cover</button>}
                  <button type="button" className="btn ghost small" onClick={() => removePhoto(p.key)}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <span className="hint">The first photo is shown on the listing card.</span>
      </div>

      <ErrorMsg message={error} />
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Post listing'}</button>
    </form>
  );
}
