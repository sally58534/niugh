# Todo Hub

A polished full-stack portfolio project that demonstrates:

- **Next.js** on the frontend in `ui/`
- **Express + TypeScript** on the backend in `backend/`
- **PostgreSQL + Prisma** for data persistence
- **OpenAPI-driven development** with a generated typed SDK
- **Docker Compose** for portable local setup on any machine

## Project structure

```text
niugh/
├── backend/
├── ui/
├── openapi/
├── scripts/
└── docker-compose.yml
```

## Prerequisites

For local development:

- Node.js
- npm
- Docker Desktop

## Quick start with Docker Compose

From the repo root:

```bash
docker compose up --build
```

Available services:

- **Frontend:** `http://localhost:3000`
- **Backend:** `http://localhost:4000`
- **Swagger docs:** `http://localhost:4000/api/docs`
- **Postgres:** `localhost:5432`

To stop everything:

```bash
docker compose down
```

To also remove the database volume:

```bash
docker compose down -v
```

---

## Run locally without Docker

### 1. Start Postgres

```bash
docker compose up -d postgres
```

### 2. Start the backend

Create `backend/.env` with:

```env
PORT=4000
CLIENT_URL=http://localhost:3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todo_app?schema=public"
JWT_SECRET="change-me-in-production"
```

Then run:

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

### 3. Start the frontend

In a second terminal, create `ui/.env.local` with:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Then run:

```bash
cd ui
npm install
npm run dev
```

---

## Running the tests

### Backend (Vitest + Supertest)

Integration tests call the real Express app against a separate Postgres database, `todo_app_test`, which is created on the first run. Postgres needs to be running:

```bash
docker compose up -d postgres
cd backend
npm test
```

To point the tests at another database, set `TEST_DATABASE_URL`.

What they cover (`backend/tests/`):

| File | Cases |
|---|---|
| `auth.test.ts` | register, duplicate email, invalid email / short password / empty body, login, wrong password, unknown email |
| `todos.test.ts` | missing or invalid token, create with defaults, priority and due date, validation errors, ordering, filters (status, priority, search, due date range), partial update, clearing a description or due date, delete, 404 for unknown ids, users cannot see or change each other's todos |
| `health.test.ts` | health check, OpenAPI document, JSON 404 |

Test data (two users and three sample todos) lives in `backend/tests/helpers.ts`.

### Frontend (Vitest + React Testing Library)

```bash
cd ui
npm test
```

Component tests in `ui/tests/` cover the todo form (submit, reset, required title, loading state), the filter bar, the todo list (empty and loading states, toggle, delete with confirmation, inline edit and cancel), the mapping from the edit form to the API request, and how backend error messages are passed through to the UI.

## OpenAPI and generated client

The API contract lives in:

- `openapi/openapi.yaml`

To regenerate the local typed SDK inside each app’s `node_modules`:

```bash
cd backend && npm run generate:api-types
cd ui && npm run generate:api-types
```

## Architecture overview

```mermaid
flowchart LR
    UI[Next.js UI\n/ui] -->|HTTP + JWT| API[Express API\n/backend]
    API -->|Prisma| DB[(PostgreSQL)]
    API --> SPEC[OpenAPI YAML\n/openapi/openapi.yaml]
    SPEC --> SDK[Generated TypeScript SDK]
    SDK --> UI
```

## Useful URLs

- `http://localhost:3000/`
- `http://localhost:3000/signup`
- `http://localhost:3000/login`
- `http://localhost:3000/todos`
- `http://localhost:4000/api/health`
- `http://localhost:4000/api/docs`
