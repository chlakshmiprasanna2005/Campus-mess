# Live Campus Mess Queue & Pre-Order System

A MERN application that lets students pre-order food from the campus mess and
see a live, auto-updating "estimated wait time" before they walk over —
instead of standing in line for 20-30 minutes to find out what's cooking.

No WebSockets are used anywhere in this project. Real-time-ish updates come
from two lightweight alternatives, both implemented and swappable:

1. **HTTP short polling** — the default. The React hook `useLiveQueue`
   re-fetches `GET /api/queue/live` every 10 seconds using `setInterval`.
2. **Server-Sent Events (SSE)** — an alternative single-connection stream at
   `GET /api/queue/stream` that pushes a fresh snapshot every 5 seconds. Pass
   `{ mode: 'sse' }` to the hook to try it.

---

## Project structure

```
campus-mess-queue/
├── backend/
│   ├── config/db.js              MongoDB connection
│   ├── controllers/              route handlers (auth, menu, orders, analytics)
│   ├── middleware/                auth guard, role guard, error handler
│   ├── models/                    User, MenuItem, Order (Mongoose schemas)
│   ├── routes/                    Express routers, incl. queue polling/SSE
│   ├── utils/                     queueCalculator, token generator, seed script
│   └── server.js
└── frontend/
    ├── public/index.html
    └── src/
        ├── api/axios.js           pre-configured axios instance + JWT header
        ├── context/AuthContext.js
        ├── hooks/useLiveQueue.js  <-- the polling/SSE hook
        ├── components/
        │   ├── common/            Navbar, ProtectedRoute
        │   ├── student/           StudentDashboard, MenuList, QueueCard, MyOrders
        │   └── admin/             AdminPanel, KanbanBoard, OrderCard, Analytics
        └── styles/                plain CSS, one file per component
```

---

## How the "Live Wait Time" is calculated

See `backend/utils/queueCalculator.js`. In short:

- We pull every order currently `pending` or `preparing`.
- Each order's own prep time = sum of `item.prepTimeMinutes * quantity`
  across its line items (bigger orders take longer, which is realistic).
- We simulate the kitchen as N parallel "stations" (`KITCHEN_STATIONS` env
  var, default 1) working through in-progress orders first, then the queue,
  FIFO. Orders already `preparing` get credit for time already spent cooking.
- The result is "if I placed an order right now, roughly how long until it's
  ready" — recomputed fresh on every request, so it's always accurate without
  needing a persistent socket connection.

---

## Prerequisites

You'll need, installed locally:

- **Node.js** v18 or newer (`node -v` to check)
- **npm** v9+ (ships with Node)
- **MongoDB** running somewhere reachable — either:
  - a local install (`mongod` running on `localhost:27017`), or
  - a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (just swap
    the connection string in `.env`)

No other services (Redis, RabbitMQ, Docker, etc.) are required.

---

## Setup & running locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env if your Mongo URI / JWT secret should be different
npm run seed     # optional: creates a demo admin + student + sample menu
npm run dev      # starts on http://localhost:5000 (nodemon, auto-restarts)
```

Demo accounts created by the seed script:
- Admin:   `admin@mess.edu` / `admin123`
- Student: `student@mess.edu` / `student123`

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
# REACT_APP_API_URL should point at your backend, e.g. http://localhost:5000/api
npm start        # starts on http://localhost:3000
```

The React dev server will open your browser automatically. Log in as the
student to place a pre-order, or as the admin to run the kitchen board and
watch analytics update as orders move through the pipeline.

### 3. Try the live queue for real

Open two browser windows: one logged in as the student on `/dashboard`, one
as admin on `/admin`. Place an order as the student, then drag it through
`Pending -> Preparing -> Ready -> Collected` as the admin. Watch the wait-time
card on the student dashboard update on its own within ~10 seconds — no page
refresh, no sockets.

---

## Environment variables

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | Port the Express server listens on (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign auth tokens — change this before deploying |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Frontend origin, used for CORS |
| `DEFAULT_PREP_TIME_MINUTES` | Fallback prep time if a menu item doesn't specify one |
| `KITCHEN_STATIONS` | How many orders the kitchen can cook in parallel (affects wait-time math) |
| `ALLOW_ADMIN_SIGNUP` | Set to `true` only in dev if you want `/api/auth/register` to allow creating admin accounts directly |

**frontend/.env**

| Variable | Description |
|---|---|
| `REACT_APP_API_URL` | Base URL of the backend API |

---

## API quick reference

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a student account |
| POST | `/api/auth/login` | Public | Log in |
| GET | `/api/menu` | Public | List today's available menu |
| POST | `/api/menu` | Admin | Add a menu item |
| PATCH | `/api/menu/:id/toggle` | Admin | Toggle item availability |
| POST | `/api/orders` | Student | Place a pre-order |
| GET | `/api/orders/mine` | Student | View my order history |
| GET | `/api/orders` | Admin | View all active orders (kanban feed) |
| PATCH | `/api/orders/:id/status` | Admin | Move an order to the next status |
| GET | `/api/queue/live` | Public | Current wait-time snapshot (polling) |
| GET | `/api/queue/stream` | Public | Same data as an SSE stream |
| GET | `/api/analytics/summary` | Admin | Today's order count/revenue + active counts |
| GET | `/api/analytics/peak-hours` | Admin | Orders grouped by hour of day |
| GET | `/api/analytics/popular-items` | Admin | Best-selling menu items |
| GET | `/api/analytics/fulfillment-time` | Admin | Average time spent in each stage |

---

## Notes on production hardening (not included, but worth doing)

- Rate-limit `/api/auth/login` and `/api/orders`.
- Add refresh tokens / shorter JWT lifetime + rotation.
- Move admin account creation to a proper invite flow instead of the seed script.
- Add request validation (e.g. `zod` or `express-validator`) on all POST/PATCH bodies.
- Add indexes as query patterns grow (a couple are already defined on `Order`).
- Swap SSE for polling (or vice versa) depending on how your hosting provider
  handles long-lived connections — some serverless platforms don't support SSE well.
