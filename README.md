# RepairConnect

RepairConnect is a MERN Stack-based local home services marketplace connecting customers with verified professionals for reliable repairs, service requests, and hassle-free home maintenance.

## Key Features

- Customer and service provider authentication
- Search and filter professionals by service category
- Location-based professional discovery
- Multiple home service categories
- Professional profiles and verification
- Service request and booking management
- Provider request acceptance and rejection
- Customer and provider dashboards
- Ratings and reviews
- Responsive user interface

## Tech Stack

- Frontend: React.js, Vite, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT
- Styling: CSS
- Icons: Lucide React

The platform helps users discover service providers, explore service categories, submit service requests, and manage bookings through a convenient digital platform.

**Initial target market:** Vadodara, Gujarat, India.

## Requirements

- Node.js 20+
- MongoDB 7+ (local or Atlas)
- npm

## Quick Start on Windows

1. Install Node.js 20+ and Docker Desktop (recommended).
2. Double-click `start-repairconnect.bat`.
3. The script creates local environment files, starts MongoDB with Docker Compose when Docker is available, installs dependencies, and opens the API and frontend in separate terminals.
4. Open http://localhost:5173. Keep both terminal windows open.

If Docker is unavailable, install and start MongoDB locally at `127.0.0.1:27017`. The backend will not start until MongoDB is reachable.

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- Frontend: http://localhost:5173
- API health: http://localhost:5000/api/v1/health

## Seed Admin

Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `backend/.env` before running `npm run seed`. The seed script creates service categories and an admin account.

## Environment

The Vite development server proxies `/api` requests to `http://127.0.0.1:5000`, so local frontend requests do not need a hard-coded API host. For production, set `VITE_API_BASE_URL` to the deployed API base URL (including `/api/v1`). See `backend/.env.example` and `frontend/.env.example`. Keep secrets only in backend environment variables. Never commit `.env`.

## Implemented Foundation

- Express API with MongoDB/Mongoose, centralized errors, Zod validation, rate limiting, Helmet and CORS.
- JWT access authentication, bcrypt password hashing, role authorization.
- Customer and provider signup/login.
- Admin seed account and role-protected endpoints.
- Service categories, provider profiles and provider discovery.
- GeoJSON location storage and a 2dsphere index.
- Booking request lifecycle with ownership checks and provider verification gate.
- Provider quote submission and customer quote acceptance.
- Reviews restricted to completed bookings and one review per booking.
- Socket.IO authenticated user rooms and persisted chat messages.
- Dashboard summary endpoints.
- Responsive React UI with public marketplace, auth, customer/provider dashboard, discovery and booking forms.

## Deployment

- Frontend: deploy `frontend` to Vercel and set `VITE_API_BASE_URL` and `VITE_SOCKET_URL`.
- Backend: deploy `backend` to Render and configure all backend environment variables and a persistent MongoDB Atlas URI.
- Set `CLIENT_URL` to the deployed frontend origin.
- Configure Atlas network access and create indexes with `npm run seed`.
