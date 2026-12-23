# RepairConnect
Trusted Repairs. Verified Professionals. Peace of Mind.

A MERN starter with a working marketplace foundation: customer/provider registration, JWT auth, provider profiles, service discovery, booking requests, quote workflow, reviews, protected dashboards, and optional Razorpay/Cloudinary/SMTP integrations.

## Requirements
- Node.js 20+
- MongoDB 7+ (local or Atlas)
- npm

## Quick start on Windows (VS Code)
1. Install Node.js 20+ and Docker Desktop (recommended).
2. Extract this ZIP; keep the `RepairConnect` folder together.
3. Double-click `start-repairconnect.bat`. It creates local environment files, starts MongoDB with Docker Compose when Docker is available, installs dependencies, and opens the API and frontend in separate terminals.
4. Open http://localhost:5173. Keep both terminal windows open.

If you do not use Docker, install and start MongoDB locally at `127.0.0.1:27017` before running the batch file. The backend will not start until MongoDB is reachable.

## Manual setup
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
Frontend: http://localhost:5173  
API health: http://localhost:5000/api/v1/health

## Seed admin
Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `backend/.env` before running `npm run seed`.
The seed script creates service categories and an admin account.

## Environment
The Vite development server proxies `/api` requests to `http://127.0.0.1:5000`, so local frontend requests do not need a hard-coded API host. For production, set `VITE_API_BASE_URL` to the deployed API base URL (including `/api/v1`). See `backend/.env.example` and `frontend/.env.example`. Keep secrets only in backend environment variables. Never commit `.env`.

## Implemented foundation
- Express API with MongoDB/Mongoose, centralized errors, Zod validation, rate limiting, Helmet and CORS.
- JWT access authentication, bcrypt password hashing, role authorization.
- Customer and provider signup/login.
- Admin seed account and role-protected endpoints.
- Service categories, provider profile and provider discovery.
- GeoJSON location storage and 2dsphere index.
- Booking request lifecycle with ownership checks and provider verification gate.
- Provider quote submission and customer quote acceptance.
- Reviews restricted to completed bookings and one review per booking.
- Socket.IO authenticated user rooms and persisted chat messages.
- Dashboard summary endpoints.
- Responsive React UI with public marketplace, auth, customer/provider dashboard, discovery and booking forms.

## Not yet production-enabled
This repository is a functional MVP foundation, not a claim that every item in the large product specification is production-complete. Razorpay order/webhook flows, secure identity-document review UI, dispute case operations, admin analytics/reporting UI, password reset/email delivery, refresh-token rotation, comprehensive automated test suites, and payout/refund workflows require credentials, policy decisions and additional implementation. Payment is deliberately not marked successful by a frontend callback. Do not launch real-money transactions until Razorpay server-side order creation, signature verification and webhook reconciliation have been configured and tested.

## Troubleshooting network errors
- Start MongoDB first; the API waits for a successful database connection before listening on port 5000.
- Confirm the API health URL returns JSON: http://localhost:5000/api/v1/health
- Confirm the frontend is using port 5173 and that both API and frontend terminal windows remain open.
- If you changed ports or deployed the API, update `CLIENT_URL` in `backend/.env` and `VITE_API_BASE_URL` in `frontend/.env`.
- The sign-in page now displays a specific connection hint instead of the browser's generic `Network Error`.

## Deployment
- Frontend: deploy `frontend` to Vercel; set `VITE_API_BASE_URL` and `VITE_SOCKET_URL`.
- Backend: deploy `backend` to Render; configure all backend env vars and a persistent MongoDB Atlas URI.
- Set `CLIENT_URL` to the deployed frontend origin.
- Configure Atlas network access and create indexes with `npm run seed`.


## Login troubleshooting

- Start the project with `start-repairconnect.bat` and keep both terminal windows open.
- Confirm `http://127.0.0.1:5000/api/v1/health` returns `success: true`.
- Confirm MongoDB is running and `backend/.env` has a reachable `MONGODB_URI`.
- Confirm `backend/.env` has a `JWT_ACCESS_SECRET` with at least 24 characters. Restart the API after changing `.env`.
- Create an account first if this is a fresh database; login does not create accounts.
- If an API request fails, the backend terminal now logs the exact route and error code in development mode.

For production, replace the local JWT secret with a cryptographically random secret and set `NODE_ENV=production`.

## Find Professionals page update

The Find Professionals page now defaults to Vadodara, Gujarat and searches for approved, available providers within 30 km of the Vadodara map centre. Service categories are created automatically by the public `/api/v1/categories` endpoint the first time the page loads, so the category tiles can appear without running a separate seed command. The list intentionally shows only providers whose verification status is `APPROVED`; it does not create fake provider profiles. A provider must register, complete their provider profile, and be approved before appearing in public search.

If the category list or provider search does not load, start MongoDB and the backend first, then refresh the page. The backend needs a valid `MONGODB_URI` in `backend/.env`.

## Customer service request flow

1. A customer opens **Find professionals**, chooses a service category and selects **View professional**.
2. The professional profile shows the approved provider's details and the categories they offer.
3. The customer submits a request with service category, preferred date/time, address and problem description.
4. The request is created with `PENDING` status. It is a request, not a confirmed appointment.
5. The provider signs in and opens **Dashboard → Incoming service requests**, then chooses **Accept** or **Reject**.
6. The customer can track the updated status in their dashboard. Accepted requests can continue through the existing quote/confirmation workflow.

The provider must be approved, available, and offer the selected category. The backend rejects past appointment times and incomplete requests.

## Marketplace empty-state behavior

When a category has no approved and available professionals within the Vadodara search radius, the page now explains that exact situation and offers actions to clear the filter/browse all professionals or join as a provider. It intentionally does not generate fake approved provider profiles. For real category results, provider accounts must complete their profile, select the matching category, and be approved by an administrator.
