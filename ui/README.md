# UI

The frontend for `Todo Hub`, designed as a clean portfolio-ready Next.js application.

## Features

- Route-based pages: `/`, `/signup`, `/login`, `/todos`
- SWR-powered data fetching and mutations
- JWT session persistence across refreshes
- Typed client generated from the OpenAPI contract
- Reusable component structure for auth and todo flows

## Environment variables

Create `ui/.env.local` with:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

No example env file is required for the frontend.

## Run locally

```bash
cd ui
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Scripts

| Command                      | Description                    |
| ---------------------------- | ------------------------------ |
| `npm run dev`                | Start the Next.js dev server   |
| `npm run build`              | Create a production build      |
| `npm run start`              | Start the production server    |
| `npm run lint`               | Run ESLint                     |
| `npm run generate:api-types` | Regenerate the local typed SDK |

## Main routes

- `GET /` — landing page
- `GET /signup` — sign-up page
- `GET /login` — login page
- `GET /todos` — authenticated todo dashboard

## Notes

- The frontend expects the backend API at `http://localhost:4000/api` by default.
- Auth state is stored locally and reused automatically after refresh.
- If the OpenAPI contract changes, rerun `npm run generate:api-types`.
