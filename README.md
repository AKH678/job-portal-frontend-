# Job Portal — Frontend

React frontend for the [Job Portal microservices backend](../Microservices-backend).
It talks to the backend only through the API Gateway (`/api/...`), never to individual services.

**Stack:** React 19 · React Router 7 · Axios · plain CSS · Vite · Vitest + React Testing Library · nginx (Docker)

## What it does

| Who | Pages |
|---|---|
| Everyone | Browse open roles with search and job-type filters, view a job, sign up, sign in |
| Job seeker | Apply with a résumé link and cover letter, track applications and their status |
| Employer / admin | Post, edit, close and delete jobs; review applicants and change their status |
| Signed-in users | Notifications, with an unread count in the header that refreshes every 30 s |

Salaries are shown in lakh / crore (`₹12–18 L a year`) and dates as dd/mm/yy.

## Run it

Start the backend first (`docker compose up --build` in `Microservices-backend`), then:

```bash
npm install
npm run dev          # http://localhost:5173
```

The dev server forwards every `/api/...` request to the gateway on `http://localhost:8080`,
so the browser only ever talks to one origin and no CORS setup is needed. Point it somewhere
else with `VITE_PROXY_TARGET=http://host:port npm run dev`.

Other scripts:

```bash
npm test             # unit tests (Vitest)
npm run build        # production build in dist/
npm run preview      # serve the production build locally, with the same /api proxy
```

### With Docker

The image builds the app and serves it with nginx, which also proxies `/api/` to the
`api-gateway` container. From the backend folder:

```bash
docker compose --profile frontend up --build      # app on http://localhost:5173
```

## How it works

- **One API client** (`src/api/client.js`): an Axios instance that adds `Authorization: Bearer <token>`
  to every request. If the gateway answers 401 (token expired or invalid) the user is signed out.
  Backend error bodies (`{ "error": "..." }`) are shown to the user as-is; gateway fallbacks (503,
  circuit breaker open) and network failures get plain-language messages.
- **Auth** (`src/context/AuthContext.jsx`): the JWT from `/api/auth/login` or `/api/auth/register`
  is kept in `localStorage` with the user's id, name and role. The app reads the token's expiry
  and signs out when it passes. The token's signature is checked by the gateway, not the browser.
- **Role-based routes** (`src/components/ProtectedRoute.jsx`): job-seeker and employer pages are
  guarded in the UI. This is a convenience only; the gateway and services enforce the same rules.
- **Safe links**: applicant résumé links are only rendered as clickable when they are `http(s)`.

## Project layout

```
src/
├── api/            client.js (Axios + error messages), endpoints.js (one function per endpoint)
├── context/        AuthContext.jsx
├── hooks/          useAsync.js (loading / error / data for a request)
├── components/     Navbar, ProtectedRoute, JobRow, shared UI (notices, badges, empty states)
├── pages/          Jobs, JobDetail, Auth (sign in / sign up), MyApplications,
│                   EmployerJobs, JobForm, JobApplications, Notifications
├── utils/          format.js (₹ lakh/crore, dd/mm/yy), url.js
└── styles.css
```

## CI/CD

`.github/workflows/ci.yml` installs, tests and builds on every push and pull request, and on
pushes to `main` publishes `ghcr.io/<owner>/job-portal-frontend`. It runs when this folder is
the root of its own GitHub repository.
