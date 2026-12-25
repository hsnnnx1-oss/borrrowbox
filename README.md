# BORROWBOX

Premium, responsive marketplace frontend built with React, Vite, React Router, and Lucide icons.

## Run locally

Use Node.js 18 or newer:

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the BorrowBox API origin. Without a configured API, authentication and marketplace actions show a connection message; no local mock accounts, listings, or transactions are created.

## API integration

The service adapter lives in `src/services/api.js`. The frontend currently expects these JSON endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/login` | Accepts `{ identifier, password, remember }`; returns `{ accessToken, user }` or `{ token, user }` |
| `POST` | `/auth/register` | Accepts `{ name, email, password }`; may return an access token or a message |
| `GET` | `/auth/me` | Resolves the authenticated user |
| `GET` | `/items` | Listings; accepts mode, search, category, condition, maxPrice, and sort filters |
| `GET` | `/items/:id` | Listing details |
| `POST` | `/items` | Create a listing |
| `PATCH` / `DELETE` | `/items/:id` | Update or remove the owner's listing |
| `POST` | `/items/:id/requests` | Submit an item request |
| `GET` | `/transactions` | Current user's transaction history; accepts `type=buy`, `rent`, `borrow`, or `thrift` |
| `GET` / `PATCH` | `/profile` | Read or update the current user's profile and reviews |
| `GET` | `/profile/items` | Current user's listings |
| `PUT` / `DELETE` | `/profile/saved-items/:id` | Save or unsave an item |
| `GET` | `/notifications` | Current user's notifications |

Authenticated requests use a bearer token. Endpoints may return either an array or an object containing the corresponding `items`, `transactions`, or `notifications` array. API response fields supply all user, product, review, and transaction data shown in the app.
