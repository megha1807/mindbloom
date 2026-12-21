# MindBloom

> **Live Demo:** _Add your deployed Vercel/Netlify URL here after deploying_
> **Demo Login:** _Add a demo account email & password here after seeding_
> **Note:** On Render's free tier, the backend sleeps when idle — the first request can take ~30–50 seconds. MindBloom shows a "Waking up the server…" banner automatically while it starts.

A full-stack productivity and mental wellness workstation built for students to stay focused, track how mood affects study output, and build consistent habits — even offline.

---

## Why MindBloom?

Students juggle deadlines, burnout, and distraction across too many separate apps. MindBloom combines a Pomodoro focus timer, study task planner, mood check-ins, and streaks in one place — and correlates **daily mood with focus minutes** in a weekly insights report so students can see *when* and *how* they actually do their best work.

---

## Screenshots

**Dashboard**
![MindBloom Dashboard](./screenshots/dashboard.png)

**Mood Tracker**
![Mood Tracker](./screenshots/mood-tracker.png)

**Tools & Features**
![Tools Page](./screenshots/tools.png)

---

## Key Features

- **Weekly Insights Report** — Correlates logged mood scores with focus minutes over the last 7 days, highlighting best focus day, average focus minutes by mood, and actionable recommendations (`GET /api/insights/weekly`).
- **Offline-Ready Focus Timer (PWA)** — Installable web app with a service worker caching the app shell. Pomodoro sessions continue offline and queue in `localStorage`, auto-syncing once connectivity returns.
- **Ambient Soundscapes & Task Linking** — Rain, forest, cafe, and stream audio loops paired with tasks selected from the Study Planner.
- **Mood Tracking & Wellness Corner** — Emoji check-ins, mood trend chart, 4-7-8 guided breathing bubble, and daily affirmations.
- **Goals, Streaks & Badges** — Session targets, study streaks, and unlockable achievement badges.
- **Security & Reliability** — JWT auth, bcrypt hashing, input validation middleware, `express-rate-limit` throttling, domain-restricted CORS, Jest + Supertest API tests, and GitHub Actions CI.

---

## Architecture

```text
React PWA (Vercel / Netlify)
   │  axios client (REACT_APP_API_URL) + offline session queue
   ▼
Express 5 REST API (Render)
   │  CORS allowlist • rate limiting • request validation • JWT auth
   ▼
MongoDB Atlas (Mongoose models: User, FocusSession, Mood, StudyTask, Goal)
```

---

## Tech Stack

- **Frontend:** React, React Router, Axios, Recharts, Framer Motion, Vanilla CSS, Service Worker / Web App Manifest
- **Backend:** Node.js, Express 5, MongoDB, Mongoose, JWT, bcryptjs, express-rate-limit
- **Testing & CI:** Jest, Supertest, GitHub Actions (`.github/workflows/ci.yml`)

---

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/megha1807/mindbloom.git
cd mindbloom
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, and CLIENT_URL
npm start
```

### 3. Frontend
```bash
cd ../frontend
npm install
cp .env.example .env
# Defaults to REACT_APP_API_URL=http://localhost:5000/api
npm start
```

- Frontend: `http://localhost:3000` (or `http://localhost:3001` if port `3000` is busy)
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

### Run Tests
```bash
cd backend
npm test
```

---

## Environment Variables

### Backend (`backend/.env` or Render dashboard)
| Variable | Description |
| --- | --- |
| `PORT` | Server port (Render sets this automatically; default `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random secret used to sign JWTs |
| `CLIENT_URL` | Comma-separated allowed frontend origins (e.g. `https://mindbloom.vercel.app`) |

### Frontend (`frontend/.env` or Vercel/Netlify dashboard)
| Variable | Description |
| --- | --- |
| `REACT_APP_API_URL` | Deployed backend API base URL including `/api` (e.g. `https://mindbloom-api.onrender.com/api`) |

---

## Suggested GitHub Repo Metadata

- **Description:** Full-stack student productivity & mental wellness PWA with offline Pomodoro timer, mood-vs-focus weekly insights, and Express/MongoDB API.
- **Topics:** `react`, `nodejs`, `express`, `mongodb`, `pwa`, `pomodoro`, `recharts`, `full-stack`, `jest`, `mental-wellness`
