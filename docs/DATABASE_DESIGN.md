# Database design

MongoDB with Mongoose. Three collections. Relationships use ObjectId references.

```
users 1 ───< listings          (listings.seller   -> users._id)
users 1 ───< reservations      (reservations.buyer -> users._id)
listings 1 ───< reservations   (reservations.listing -> listings._id)
```

One user can sell many listings and be the buyer in many reservations. One listing can receive many reservation requests.

## users

| Field | Type | Rules |
|---|---|---|
| name | String | required, trimmed |
| email | String | required, unique, lowercase, valid email format |
| password | String | required, at least 8 characters with a letter and a number, stored as a bcrypt hash |
| role | String | `student` or `admin`, default `student` |
| createdAt | Date | set automatically |

## listings

| Field | Type | Rules |
|---|---|---|
| title | String | required, max 100 characters |
| description | String | optional, max 1000 characters |
| price | Number | required, 0 or more |
| quantity | Number | whole number, 0 or more, default 1 |
| category | String | books, electronics, lab-equipment, notes or other |
| condition | String | new, like-new, good or fair |
| **phone** | String | seller's contact number, required for new listings; Egyptian mobile or +international; spaces and dashes removed |
| **images** | [String] | 1 to 5 photo links (`/uploads/...` or http(s)); the first one is the cover |
| imageUrl | String | copy of `images[0]`, kept for older data |
| status | String | available, reserved or sold, default available |
| seller | ObjectId | required, references users |
| createdAt | Date | set automatically |

Indexes: `title` (text), `category + price`, `seller`, `status + createdAt`.

## reservations

| Field | Type | Rules |
|---|---|---|
| listing | ObjectId | required, references listings |
| buyer | ObjectId | required, references users |
| message | String | optional, max 300 characters |
| status | String | pending, accepted, rejected or cancelled, default pending |
| createdAt | Date | set automatically |

## Rules enforced by the API

- `seller` and `buyer` always come from the JWT, never from the request body.
- Only the seller (or an admin) can edit or delete a listing.
- Only the seller can accept or reject a reservation, only the buyer can cancel, and only while it is pending.
- Accepting a reservation takes one unit from `quantity` atomically; at 0 the listing becomes `reserved`.
- The phone number is removed from the public listing list and from the details response for guests.
- Deleting a listing also deletes its reservations and its uploaded photo files.
