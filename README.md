# ChefEzy / GenZeChef — Full-Stack Application

On-demand home cooking marketplace: customers request a cook, get matched with a
nearby available chef in real time, and the chef cooks at the customer's home.

## Stack
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, Helmet, rate limiting
- **Frontend:** React 18, Vite, React Router, Tailwind CSS, Axios
- **DevOps:** GitHub Actions CI, Docker (backend + frontend), docker-compose for local dev

## Project structure
```
chefezy-fullstack/
├── server/              # Express API
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/       # User, Chef, Booking
│   │   ├── middleware/   # auth, errorHandler
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── server.js
│   ├── Dockerfile
│   └── .env.example
├── client/              # React app
│   ├── src/
│   │   ├── pages/        # Landing, Login, Register, ChefBrowse, Dashboard
│   │   ├── components/   # Navbar, ChefCard, ProtectedRoute
│   │   ├── context/AuthContext.jsx
│   │   └── services/api.js
│   ├── Dockerfile
│   └── nginx.conf
├── .github/workflows/ci.yml
├── docker-compose.yml
└── DEVOPS_RUNBOOK.md
```

## Local setup

### 1. Backend
```bash
cd server
cp .env.example .env   # fill in MONGO_URI and JWT_SECRET
npm install
npm run dev             # http://localhost:5000
```

### 2. Frontend
```bash
cd client
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

### 3. Docker (both services)
```bash
cp server/.env.example server/.env   # fill in real values
docker compose up --build
```

## Core features implemented
- JWT authentication with role-based access (customer / chef / admin)
- Password hashing (bcrypt), Helmet security headers, CORS allow-list, rate limiting
- Chef profile + geospatial "nearby available chefs" search (MongoDB `2dsphere` index)
- Booking lifecycle: `pending → assigned → in-progress → completed` (or `cancelled`)
- Customer dashboard: create/cancel bookings, view booking history
- Chef dashboard: toggle availability, progress assigned jobs
- Admin-only endpoints: list users, list all bookings, assign chef to a booking
- Centralized error handling, input validation, `/health` endpoint
- CI pipeline (lint + test + build for both apps), Dockerfiles for both apps

## API overview
| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | /api/auth/register | Public | Create account |
| POST | /api/auth/login | Public | Log in |
| GET | /api/auth/me | Private | Current user |
| GET | /api/chefs/nearby | Public | Geospatial chef search |
| POST | /api/chefs/profile | Chef | Create/update chef profile |
| PATCH | /api/chefs/availability | Chef | Set available/busy/offline |
| POST | /api/bookings | Customer | Create booking |
| GET | /api/bookings | Customer | My bookings |
| GET | /api/bookings/chef | Chef | My assigned jobs |
| PATCH | /api/bookings/:id/status | Owner/Chef/Admin | Progress or cancel |
| PATCH | /api/bookings/:id/assign | Admin | Assign chef to booking |
| GET | /api/bookings/admin/all | Admin | All bookings |
| GET | /api/users | Admin | List users |

See `DEVOPS_RUNBOOK.md` for deployment, rollback, and incident-response steps, and
`.env.example` in each app for required configuration.

## Security notes
- Never commit `.env` files — only `.env.example` (variable names, no values) is tracked.
- Run `npm audit` in both `server/` and `client/` regularly and before releases.
- Rotate `JWT_SECRET` and database credentials if ever exposed.
