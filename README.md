# MyGym

MyGym is a fitness-class and trainer community frontend backed by the supplied Express API. It includes public class and community browsing, direct bookings, favorites, threaded discussion, role-aware member/trainer/admin dashboards, notifications, and Imgbb image uploads.

## Stack

- Next.js 16 App Router and React 19 (JavaScript/JSX)
- Tailwind CSS 4 with a custom DaisyUI 5 MyGym theme
- Axios with credentialed HTTP-only-cookie requests
- SWR for remote data and Recharts for dashboard visualizations
- React Hot Toast and Lucide icons

## Requirements

- Node.js compatible with Next.js 16
- pnpm
- The separately deployed MyGym Express API

## Environment

Copy `.env.example` to `.env.local` for local development, then set:

- `NEXT_PUBLIC_API_URL`: Express API origin including its `/api` prefix (for example, `http://localhost:5000/api` locally). For a deployed frontend, use the deployed API URL, not localhost.
- `NEXT_PUBLIC_IMGBB_API_KEY`: Imgbb upload key used by the browser for class, forum, and profile images. This is a public browser key; restrict it in Imgbb if possible.
- `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`: Better Auth configuration sharing the backend's `mygym_db` MongoDB database.

Authentication uses Better Auth (`/api/auth/*`) for Email/Password (and optional Google OAuth), and exchanges the signed-in email with `POST /api/jwt` on the Express API so Axios continues sending HTTP-only cookies with `withCredentials: true`.

## Development

```bash
pnpm install
pnpm dev
```

## Production build

```bash
pnpm build
pnpm start
```

## Backend configuration

The frontend expects the routes and payloads in the supplied API contract. Configure the Express API CORS allowlist to include each frontend origin, set `Access-Control-Allow-Credentials: true`, and use secure, HTTP-only cookies with a `SameSite`/domain policy appropriate for the frontend and API origins. Do not use `*` as the credentialed CORS origin. API authorization must be enforced server-side for every protected read and mutation; frontend role checks are only presentation controls.

Direct payment-gateway functionality is intentionally not included.
