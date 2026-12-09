# Campus Marketplace

MERN project for NETW708. Students buy and sell second-hand items.

```
server/   Express + Mongoose API (port 5000)
client/   React + Vite app (port 5173)
```

## Run it

You need Node 18 or newer and a MongoDB Atlas database.

```bash
# backend
cd server
cp .env.example .env      # then fill in MONGO_URI and JWT_SECRET
npm install
npm run dev

# frontend (second terminal)
cd client
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. Check the API at http://localhost:5000/api/health.

Never commit `.env`. Do commit `package-lock.json`.

## Making an admin

Registration always creates a student. To make an admin, register normally, then
open the user in MongoDB Atlas (Browse Collections, users) and change `role` to `admin`.

## API contract

Everyone builds against this list. If you want to change a route or a field, tell
the team first and update this file in the same pull request.

Errors always look like `{ "message": "..." }` with a 400, 401, 403 or 404 status.
Routes marked (login) need the header `Authorization: Bearer <token>`.

| Method | Route | Who | Body / query | Returns |
|---|---|---|---|---|
| POST | /api/auth/register | anyone | name, email, password | { user, token } |
| POST | /api/auth/login | anyone | email, password | { user, token } |
| GET | /api/auth/me | login | | { user } |
| GET | /api/users | admin | | list of users |
| GET | /api/listings | anyone | q, category, condition, minPrice, maxPrice, sort (newest, price_asc, price_desc) | list of listings |
| GET | /api/listings/:id | anyone | | listing |
| POST | /api/listings | login | title, price, description, category, condition, imageUrl | listing |
| PUT | /api/listings/:id | seller or admin | any listing field, including status | listing |
| DELETE | /api/listings/:id | seller or admin | | { message } |
| POST | /api/reservations | login | listing (id), message | reservation |
| GET | /api/reservations/mine | login | | my requests as a buyer |
| GET | /api/reservations/incoming | login | | requests on my listings |
| PUT | /api/reservations/:id | login | status: accepted or rejected (seller), cancelled (buyer) | reservation |

## Who does what

| Part | Owner | Where |
|---|---|---|
| Backend: routes, controllers, JWT middleware, error handling | | server/routes, controllers, middleware |
| Frontend: pages, components, forms, loading and error states | | client/src |
| Integration and database: models, validation, connecting client to API, testing, README | | server/models, client/src/api.js |

## Git workflow

1. `git pull` on main before you start.
2. Make a branch: `git checkout -b feature/short-name`.
3. Commit small and often, push the branch, open a pull request.
4. Someone else on the team looks at it, then merge into main.

## What is already done

- Auth: register, login, JWT middleware, admin-only middleware
- The three Mongoose models with validation
- Listings CRUD with search, filter and sort
- Reservations with accept, reject and cancel
- Error handler (validation, bad ids, duplicate email)
- React: API helper that attaches the token, auth context, Login and Browse pages

## What is still to do

- Frontend: Register, Listing Details, Create/Edit listing form, My Listings, My Reservations, Admin page, reusable components (ListingCard, FilterBar)
- Backend: test every route in Postman and check the status codes
- Everyone: be able to explain your own part at the evaluation
