# ProjectFlow Frontend

Frontend-only React + TypeScript implementation of the supplied Figma prototype.

```bash
npm install
npm run dev
```

No backend is required. Forms validate locally and redirect between pages.

## Backend

The `backend` folder contains the PostgreSQL/Prisma API and authentication endpoints.

1. Install PostgreSQL and create a database named `projectflow`.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and `JWT_SECRET`.
3. Run the backend setup:

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The API runs at `http://localhost:4000`. Available auth endpoints are `POST /api/auth/register` and `POST /api/auth/login`.
