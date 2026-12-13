const BASE = import.meta.env.VITE_API_URL || '/api';

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth-expired'));
    const msg = data?.message || data?.error || data?.errors?.[0]?.message || `Request failed (${res.status})`;
    throw Object.assign(new Error(msg), { status: res.status });
  }
  return data;
}

export const MAX_IMAGES = 5;

// Uploads up to 5 image files in one request and returns their URLs: { imageUrls: [...] }
export async function uploadImages(files) {
  const token = localStorage.getItem('token');
  const body = new FormData();
  files.forEach((f) => body.append('images', f));
  const res = await fetch(BASE + '/upload', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth-expired'));
    throw Object.assign(new Error(data?.message || `Upload failed (${res.status})`), { status: res.status });
  }
  return data;
}

export const toArray = (d) =>
  Array.isArray(d) ? d : d?.listings || d?.reservations || d?.users || d?.data || [];
export const idOf = (x) => (x && typeof x === 'object' ? x._id || x.id : x);
export const money = (n) => `${Number(n).toLocaleString('en-EG')} EGP`;

// ----- helpers for photos and phone numbers -----

// If the API is on another host, /uploads/... links must point at that host
const ORIGIN = /^https?:\/\//.test(BASE) ? new URL(BASE).origin : '';
export const assetUrl = (u) => (u && u.startsWith('/uploads/') ? ORIGIN + u : u);

// All photos of a listing (works for old listings that only have imageUrl)
export const imagesOf = (l) =>
  (l?.images?.length ? l.images : l?.imageUrl ? [l.imageUrl] : []).map(assetUrl);

// Same rule as the backend: Egyptian mobile or +<country code> number
export const PHONE_PATTERN = '^(\\+?20|0)?1[0125][0-9]{8}$|^\\+[0-9]{8,15}$';
export const cleanPhone = (v) => String(v || '').replace(/[\s\-().]/g, '').replace(/^00/, '+');
export const isValidPhone = (v) => new RegExp(PHONE_PATTERN).test(cleanPhone(v));


