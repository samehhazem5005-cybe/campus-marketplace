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

export async function uploadImage(file) {
  const token = localStorage.getItem('token');
  const body = new FormData();
  body.append('image', file);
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