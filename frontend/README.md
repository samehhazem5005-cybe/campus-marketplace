# Campus Marketplace – Frontend (React + Vite)

## Run it
```bash
npm install
npm run dev
```
The Express backend must be running on **http://localhost:5000**. `vite.config.js` proxies every `/api/...`
request to it. If your backend uses another port, change it there (or set `VITE_API_URL=http://host:port/api` in `.env`).

Copy `.env.example` to `.env` if it is missing. The default `VITE_API_URL=/api` uses the Vite proxy. `.env` is not committed or submitted; `.env.example` is.

## API contract the frontend expects (agree on this with the backend teammate)
Every request sends `Authorization: Bearer <jwt>` when logged in. Errors must return JSON like `{ "message": "..." }`.

| Method | Path | Body / query | Response |
|---|---|---|---|
| POST | /api/auth/register | name, email, password | 201 (any JSON) |
| POST | /api/auth/login | email, password | `{ token, user: { _id, name, email, role } }` |
| GET | /api/listings | `search, category, condition, status, minPrice, maxPrice, sort` (`newest`, `price_asc`, `price_desc`) | array of listings, `seller` populated with `name` |
| GET | /api/listings/mine | – | array (current user's listings) |
| GET | /api/listings/:id | – | listing, `seller` populated with `{_id, name}`; `phone` only when logged in |
| POST | /api/listings | title, description, price, quantity, category, condition, phone, images (1 to 5) | created listing |
| POST | /api/upload | multipart, field `images` (up to 5 files) | `{ imageUrls: [...] }` |
| PUT | /api/listings/:id | any listing fields (incl. `status`) | updated listing (seller or admin only) |
| DELETE | /api/listings/:id | – | seller or admin only |
| POST | /api/reservations | listing, message | created reservation |
| GET | /api/reservations/mine | – | buyer's reservations, `listing` populated (`title`, `price`) |
| GET | /api/reservations/incoming | – | reservations on the seller's listings, `buyer` and `listing` populated |
| PATCH | /api/reservations/:id | `{ status: accepted | rejected | cancelled }` | updated reservation (accepting must set the listing to `reserved`) |
| GET | /api/users | – | array, admin only (403 for students) |

Define `/listings/mine` and `/reservations/mine|incoming` **before** `/:id` routes in Express.

## Structure
`src/api.js` fetch helper · `src/AuthContext.jsx` login/logout state · `src/components/` Navbar, ListingCard, ImageGallery,
ProtectedRoute, Feedback (loading, error, toasts) · `src/pages/` Browse, ListingDetails, ListingForm, Login, Register,
MyListings, MyReservations, Admin.
