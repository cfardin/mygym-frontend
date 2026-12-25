# MyGym

MyGym is a fitness-class and trainer community frontend backed by the supplied Express API. It includes public class and community browsing, direct bookings, favorites, threaded discussion, role-aware member/trainer/admin dashboards, notifications, and Imgbb image uploads.

## Live URLs

- **Frontend:** https://mygym-frontend.vercel.app
- **Backend API:** https://mygym-backend-six.vercel.app

## Stack

- Next.js 16 App Router and React 19 (JavaScript/JSX)
- Tailwind CSS 4 with a custom DaisyUI 5 MyGym theme
- Better Auth (Email/Password + optional Google OAuth) sharing `mygym_db`
- Axios with credentialed HTTP-only-cookie requests
- SWR for remote data and Recharts for dashboard visualizations
- React Hot Toast and Lucide icons

## Requirements

- Node.js compatible with Next.js 16
- npm (uses `package-lock.json`)
- MongoDB Atlas (or local MongoDB) with the `mygym_db` database
- The separately deployed MyGym Express API

## Environment

Create a `.env` or `.env.local` file in `frontend/` and set:

- `NEXT_PUBLIC_API_URL`: Express API origin including its `/api` prefix (e.g., `http://localhost:5000/api` locally, or `https://mygym-backend-six.vercel.app/api` in production).
- `NEXT_PUBLIC_IMGBB_API_KEY`: Imgbb upload key used by the browser for class, forum, and profile images. This is a public browser key; restrict it in Imgbb if possible.
- `MONGODB_URI`: MongoDB connection string sharing the backend's `mygym_db` database. If your local network blocks `mongodb+srv://` (`querySrv ECONNREFUSED`), use the direct `mongodb://` shard URI instead.
- `BETTER_AUTH_SECRET`: Secret key for Better Auth.
- `BETTER_AUTH_URL`: Frontend origin without a trailing slash (e.g., `http://localhost:3000` locally, or `https://mygym-frontend.vercel.app` in production).
- `NEXT_PUBLIC_BETTER_AUTH_URL`: Same frontend origin as `BETTER_AUTH_URL`.
- *(Optional)* `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` to enable Google Sign-In.

Authentication uses Better Auth (`/api/auth/*`) for Email/Password (and optional Google OAuth), and exchanges the signed-in email with `POST /api/jwt` on the Express API so Axios continues sending HTTP-only cookies with `withCredentials: true`.

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm start
```

## Deployment (Vercel)

### Frontend
- Set **Root Directory** to `frontend`.
- Add `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_IMGBB_API_KEY`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_BETTER_AUTH_URL` for **Production** (no trailing slashes on URLs).

### Backend
- Set `CLIENT_URL=https://mygym-frontend.vercel.app` (no trailing slash) and `NODE_ENV=production` so CORS with credentials and `SameSite=None; Secure` cookies work across domains.
- Ensure MongoDB Atlas **Network Access** allows `0.0.0.0/0` for Vercel serverless functions.

## Backend configuration

The frontend expects the routes and payloads in the supplied API contract. Configure the Express API CORS allowlist to include each frontend origin, set `Access-Control-Allow-Credentials: true`, and use secure, HTTP-only cookies with a `SameSite`/domain policy appropriate for the frontend and API origins. Do not use `*` as the credentialed CORS origin. API authorization must be enforced server-side for every protected read and mutation; frontend role checks are only presentation controls.

Direct payment-gateway functionality is intentionally not included.
