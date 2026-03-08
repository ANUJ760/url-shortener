## URL Shortener

Full-stack URL shortener with:
- custom short links
- optional expiry and click limits
- live click events via Socket.IO

## Tech Stack

- Frontend: Next.js 16, React 19, TypeScript
- Backend: Express 5, Mongoose, Socket.IO
- Database: MongoDB

## Project Structure

- `frontend/` Next.js app
- `backend/` Express API + redirect service

## Prerequisites

- Node.js 20+ (or current LTS)
- npm
- MongoDB running locally or a MongoDB Atlas URI

## Environment Setup

1. Backend env:

```bash
cd backend
cp .env.example .env
```

2. Frontend env:

```bash
cd ../frontend
cp .env.example .env.local
```

## Run Locally

1. Start backend:

```bash
cd backend
npm install
npm run dev
```

2. Start frontend:

```bash
cd ../frontend
npm install
npm run dev
```

3. Open:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

## Default Environment Values

Backend (`backend/.env.example`)
- `MONGO_URI=mongodb://127.0.0.1:27017/url_shortener`
- `PORT=5000`
- `FRONTEND_ORIGIN=http://localhost:3000`

Frontend (`frontend/.env.example`)
- `NEXT_PUBLIC_BACKEND_URL=http://localhost:5000`

## API

- `POST /api/shorten`
  - body:
    - `longUrl` (required)
    - `expiresAt` (optional ISO date string)
    - `maxClicks` (optional positive integer)
  - returns:
    - `message`
    - `shortUrl`
    - `shortCode`

- `GET /:shortCode`
  - redirects to destination
  - emits `url-click` socket event

## Quick Verification

```bash
curl -X POST http://localhost:5000/api/shorten \
  -H 'content-type: application/json' \
  -d '{"longUrl":"https://example.com"}'
```

Then open returned short URL in browser and confirm live click appears on frontend.
