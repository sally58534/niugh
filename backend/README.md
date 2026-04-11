# Backend

Express + TypeScript API for `Todo Hub`.

## Features

- JWT authentication
- Todo CRUD with filtering
- Prisma + PostgreSQL
- Swagger UI and OpenAPI YAML

## Environment variables

Create `backend/.env` with:

```env
PORT=4000
CLIENT_URL=http://localhost:3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todo_app?schema=public"
JWT_SECRET="change-me-in-production"
```

## Run locally

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

API base URL: `http://localhost:4000`

## Useful endpoints

- `GET /api/health`
- `GET /api/docs`
- `GET /api/openapi.json`
- `GET /api/openapi.yaml`

## Scripts

| Command                      | Description                       |
| ---------------------------- | --------------------------------- |
| `npm run dev`                | Start the API in watch mode       |
| `npm run build`              | Compile TypeScript to `dist/`     |
| `npm run start`              | Run the compiled server           |
| `npm run prisma:generate`    | Generate the Prisma client        |
| `npm run prisma:migrate`     | Run Prisma migrations             |
| `npm run openapi:generate`   | Generate `openapi.json` from YAML |
| `npm run generate:api-types` | Regenerate the local typed SDK    |

## Docker

From the repository root:

```bash
docker compose up --build
```

That brings up the API together with Postgres and the frontend.
