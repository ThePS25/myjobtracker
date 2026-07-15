# Job Application Tracker

Personal job application tracker — replace spreadsheets with a clean dashboard.

## Stack

- **Frontend:** React, TypeScript, Vite, TailwindCSS, shadcn/ui, React Query, Zustand, TanStack Table, React Hook Form
- **Backend:** Node.js, Express, TypeScript, Mongoose
- **Database:** MongoDB Atlas + GridFS for document storage

## Setup

### 1. MongoDB Atlas

1. Create a free Atlas cluster
2. Create a database user and allow network access (or `0.0.0.0/0` for local dev)
3. Copy the connection string

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set MONGODB_URI
npm install
npm run dev
```

API runs at `http://localhost:5000`. Health check: `GET /api/health`.

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`. In dev, Vite proxies `/api` to the backend.

## Environment

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | Atlas connection string |
| `PORT` | Backend port (default `5000`) |
| `CLIENT_URL` | Frontend origin for CORS (default `http://localhost:5173`) |
| `JWT_SECRET` | Secret used to sign auth tokens |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base URL. Local: `/api` (Vite proxy). Different domains: full URL, e.g. `https://api.yourdomain.com/api` |

When frontend and backend are on **different domains**, also set backend `CLIENT_URL` to your frontend origin (CORS), and build the frontend with the production `VITE_API_URL` baked in (`npm run build`).

## Deploy (Render)

### Backend (Web Service)

- **Root Directory:** `backend`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Env vars:** `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL), `NODE_ENV=production`

### Frontend (Static Site)

- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Env vars:** `VITE_API_URL=https://your-backend.onrender.com/api`

## Auth

1. Open `http://localhost:5173/register` and create your account
2. Sign in at `/login`
3. Log out from the sidebar user panel

Protected APIs require `Authorization: Bearer <token>`. Register/login are public.

## Features

- Email/password login & logout (JWT)
- Dashboard with status cards, recent apps, upcoming interviews, follow-ups
- Full CRUD for applications with filters, search, and sorting
- Interview tracking with timeline
- Markdown JD and notes
- Document uploads via GridFS
- Activity timeline
- Simple analytics (by source/status, conversion rates)
- Dark / light mode
