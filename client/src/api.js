import axios from 'axios';

// One place that knows where the backend is. Every page imports this.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach the JWT to every request if we have one.
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    /* localStorage blocked, continue without a token */
  }
  return config;
});

// Turn axios errors into a plain message the UI can show.
export function errorMessage(err) {
  return err.response?.data?.message || err.message || 'Something went wrong';
}

export default api;
