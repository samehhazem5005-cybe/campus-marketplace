# Campus Marketplace

NETW708 Networks Lab, MERN stack project. A website where GUC students buy and sell second-hand
things (textbooks, calculators, laptops, lab equipment). Sellers post listings with up to 5 photos and a
phone number, buyers search, filter and reserve, and the seller accepts or rejects the request.

**Team**

| Name | Role |
|---|---|
| Mohamed Hosameldin | Backend: Express server, routes, controllers, JWT middleware, error handling |
| Mohamed Ahmed Hassan Elshafey | Frontend: React pages and components, forms, routing, loading and error states |
| Sameh Hazem | Integration and database: Mongoose schemas, connecting React to the API, testing, README, slides |

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose (local installation or MongoDB Atlas) |
| Backend | Node.js + Express REST API, JWT, bcrypt, multer (uploads), helmet, express-rate-limit |
| Frontend | React 18 (functional components and hooks) built with Vite, React Router |

```
backend/    Express + Mongoose API (port 5000)
frontend/   React + Vite app (port 5173)
docs/       Database design
```

## Features

- Register and log in (unique email, password of 8+ characters with a letter and a number). Login returns a signed JWT; logging out removes it on the client.
- Protected routes return **401** without a valid token, admin-only routes return **403** for students.
- Create, view, edit and delete listings: title, description, price, quantity, category, condition, **seller phone number** and **up to 5 photos** (the first one is the cover; photos can be reordered and removed).
- Photos are always shown in full (never cropped): gallery with arrows, thumbnails and keyboard navigation.
- The seller's phone number is its own field. The API only sends it to logged-in users, and only buyers see it on the listing page.
- Search by keyword (title and description), filter by category, condition, price range and availability, sort by newest or price.
- Reserve a listing with an optional message. The seller accepts or rejects, the buyer can cancel while pending, accepting takes one unit from the stock and the listing becomes reserved when the last unit is taken.
- Pages: Browse, Listing Details, Login, Register, Sell/Edit listing, My Listings, My Reservations, Admin (users list and listing moderation).
- Loading states, success toasts and error messages on every page.

## Run it

You need:

- **Node.js 22 or newer** (check with `node -v`). Some dependencies, such as helmet, do not support older versions.
- **MongoDB**, either installed on your computer or a free MongoDB Atlas database.

```bash
# 1. backend
cd backend
cp .env.example .env        # then open .env and fill in MONGO_URI and JWT_SECRET
npm install
npm run dev                 # http://localhost:5000  (health check: /api/health)

# 2. frontend (second terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

### The `.env` file (backend)

The real `.env` is never uploaded to GitHub, so create it inside the `backend` folder.

Local MongoDB (make sure the MongoDB service is running):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campus-marketplace
JWT_SECRET=any-long-random-text
JWT_EXPIRES_IN=7d
```

MongoDB Atlas: use the same file, but paste your own connection string (Atlas, Connect, Drivers) as `MONGO_URI`.

Never commit `.env`. Do commit `package-lock.json`.

Uploaded photos are saved in `backend/uploads/` and served at `/uploads/...`.

### Making an admin

Registration always creates a student, so an admin is made in two steps:

1. Register a normal account on the website (for example `admin@guc.edu.eg`).
2. Turn that account into an admin from the `backend` folder (MongoDB must be running):

```bash
cd backend
node scripts/makeAdmin.js admin@guc.edu.eg
```

It prints `admin@guc.edu.eg is now admin`. Then **log out and log in again** with that account, because the role is saved when you log in. An **Admin** link appears in the top menu and opens the page with the users list and listing moderation.

### Upgrading old data

Listings created before this version have one `imageUrl` and no phone number. They still display correctly.
To copy the old image into the new `images` array run once:

```bash
cd backend
node scripts/migrateListings.js
```

Old listings without a phone number can still be edited, and the seller can add the number from the Edit page.

### Tests

```bash
cd backend
npm test        # model validation + 401/404 checks, no database needed
```

## API

Errors always look like `{ "message": "..." }` with a 400, 401, 403, 404 or 409 status.
Routes marked (login) need the header `Authorization: Bearer <token>`.

| Method | Route | Who | Body / query | Returns |
|---|---|---|---|---|
| GET | /api/health | anyone | | { status } |
| POST | /api/auth/register | anyone | name, email, password | { user } |
| POST | /api/auth/login | anyone | email, password | { user, token } |
| GET | /api/auth/me | login | | { user } |
| GET | /api/users | admin | | list of users |
| GET | /api/listings | anyone | search, category, condition, status, minPrice, maxPrice, sort (newest, price_asc, price_desc) | list of listings (no phone) |
| GET | /api/listings/mine | login | | my listings |
| GET | /api/listings/:id | anyone | | listing (`phone` only when logged in) |
| POST | /api/listings | login | title, price, category, condition, **phone**, **images** (1 to 5 links), description, quantity | listing |
| PUT | /api/listings/:id | seller or admin | any listing field, including phone, images and status | listing |
| DELETE | /api/listings/:id | seller or admin | | { message } (also deletes its photo files) |
| POST | /api/upload | login | multipart form, field `images`, up to 5 files (JPG, PNG, WebP, 5 MB each) | { imageUrls: [...] } |
| POST | /api/reservations | login | listing (id), message | reservation |
| GET | /api/reservations/mine | login | | my requests as a buyer |
| GET | /api/reservations/incoming | login | | requests on my listings |
| PATCH | /api/reservations/:id | login | status: accepted or rejected (seller), cancelled (buyer) | reservation |

Valid phone numbers: Egyptian mobile (`01012345678`, `+201012345678`) or international (`+441234567890`).
Spaces and dashes are removed before saving.

## Database design

See [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md): three collections (`users`, `listings`, `reservations`) linked with ObjectId references.

## Notes and limitations

- A listing becomes `reserved` automatically when its last unit is accepted. The `sold` status exists in the database and API, but the website has no button for it.
- Photos are stored on the computer that runs the backend (`backend/uploads/`), so run the backend and frontend on the same computer when demonstrating.
- Registration accepts any valid email address; it is not restricted to GUC emails.

## Submission checklist (NETW708)

- [x] Frontend and backend source code with all folders
- [x] README with features, setup and team members (this file)
- [x] MongoDB database design (`docs/DATABASE_DESIGN.md`)
- [x] Short presentation slides (idea, architecture, database design, implementation)
- Everyone must be able to explain their own part at the evaluation.
