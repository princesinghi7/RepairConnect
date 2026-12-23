# API v1 quick reference

Base URL: `/api/v1`  
All protected routes use the HttpOnly `accessToken` cookie (or Bearer token for API clients).

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Health check |
| POST | `/auth/register` | Public | Customer/provider registration |
| POST | `/auth/login` | Public | Sign in |
| POST | `/auth/logout` | Authenticated | Clear session cookie |
| GET | `/auth/me` | Authenticated | Current user |
| GET | `/categories` | Public | Active service categories |
| GET | `/providers` | Public | Approved provider discovery; `q`, `category`, `lat`, `lng`, `radius`, `minRating`, `sort`, `page`, `limit` |
| GET | `/providers/me` | Provider | Own provider profile |
| PATCH | `/providers/me` | Provider | Update provider profile |
| POST | `/bookings` | Customer | Request a booking |
| GET | `/bookings` | Authenticated | Own bookings / provider jobs |
| PATCH | `/bookings/:id/status` | Booking party/Admin | Validated status transition |
| POST | `/bookings/:id/quotes` | Provider | Submit quote in integer paise |
| POST | `/bookings/:id/quote-decision` | Customer | Accept/reject quote |
| POST | `/reviews` | Customer | Review completed booking |

Amounts are integer paise. Provider locations use GeoJSON `[longitude, latitude]`.
