<div align="center">

# 🌱 MindBloom

**A productivity and mental wellness PWA that helps students see how their mood shapes their focus.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-mindbloom--xi--self.vercel.app-6366f1?style=for-the-badge)](https://mindbloom-xi-self.vercel.app/)

[![CI](https://github.com/megha1807/mindbloom/actions/workflows/ci.yml/badge.svg)](https://github.com/megha1807/mindbloom/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?logo=pwa&logoColor=white)

</div>

## Try it now

| Item | Value |
| --- | --- |
| **Live app** | [https://mindbloom-xi-self.vercel.app](https://mindbloom-xi-self.vercel.app) |
| **Demo email** | `demo@mindbloom.app` |
| **Demo password** | `Demo1234!` |

> Heads up: the backend runs on Render's free tier, so it sleeps when idle. The first request can take 30 to 50 seconds. MindBloom shows a "Waking up the server..." banner while it starts. The demo account is shared, so its data may change over time.

## Screenshots

<table>
  <tr>
    <td align="center" width="50%"><b>Home</b><br/><img src="screenshots/home.jpg" alt="MindBloom Home Page" width="100%"/></td>
    <td align="center" width="50%"><b>Dashboard &amp; Smart Insights</b><br/><img src="screenshots/dashboard.png" alt="MindBloom Dashboard and Smart Insights" width="100%"/></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Charts &amp; 12-Week Heatmap</b><br/><img src="screenshots/heatmap.png" alt="MindBloom Charts and 12-Week Focus Heatmap" width="100%"/></td>
    <td align="center" width="50%"><b>Mood Tracker</b><br/><img src="screenshots/mood-tracker.png" alt="Mood Tracker" width="100%"/></td>
  </tr>
  <tr>
    <td align="center" colspan="2"><b>Tools and Features</b><br/><img src="screenshots/tools.png" alt="Tools Page" width="60%"/></td>
  </tr>
</table>

## Why MindBloom?

Students juggle deadlines, burnout, and distraction across too many separate apps. MindBloom brings a Pomodoro focus timer, a study planner, mood check-ins, and streaks into one place. Its weekly insights report connects daily mood with focus minutes, so students can see when and how they actually do their best work.

## Features

### Focus and productivity
- **Focus timer with task linking:** run Pomodoro sessions tied to tasks from the Study Planner.
- **Ambient soundscapes:** rain, forest, cafe, and stream loops to set the mood.
- **Goals, streaks, and badges:** set session targets, build a study streak, and unlock achievements.

### Wellness
- **Mood tracking:** quick emoji check-ins with a mood trend chart.
- **Wellness Corner:** an interactive 4-7-8 breathing guide and daily affirmations.

### Insights
- **Weekly insights report:** correlates mood scores with focus minutes over the last 7 days (unlocks at 3+ active days). It highlights your best focus day, average focus minutes by mood, and practical recommendations.
- **Smart study recommendations:** analyzes your focus history (timezone-aware, unlocks at 8+ sessions) to suggest your strongest time of day and session length, with one-click pre-selection on the Focus Timer.
- **12-week focus heatmap:** a GitHub-style calendar shaded in sage greens by daily minutes studied.
- **Analytics dashboard:** summary cards, a 7-day focus vs mood chart, an average focus by mood chart, and daily session trends built with Recharts.

### Reliability, privacy, and security
- **Installable and offline-ready:** a service worker caches the app shell. Sessions completed offline are saved locally and sync automatically when you reconnect.
- **Settings and privacy controls:** edit display name, toggle browser reminders (permission requested only on toggle), change password (current password required), export all data as JSON or formula-safe CSV without the password hash, and permanently delete your account and all owned data.
- **Hardened API:** JWT authentication, bcrypt password hashing, request validation, rate limiting on auth/password/delete endpoints, demo-account protection, ownership checks on records, and a domain-restricted CORS allowlist.
- **Tested and automated:** Jest and Supertest API tests, with GitHub Actions running tests and a production build on every push.

## Architecture

```mermaid
flowchart TD
    A["React PWA<br/>Vercel"] -->|"Axios client + offline session queue"| B["Express REST API<br/>Render"]
    B -->|"CORS allowlist, rate limiting,<br/>validation, JWT auth"| C[("MongoDB Atlas")]
    C --- D["User, FocusSession, Mood,<br/>StudyTask, Goal"]
```

## Project structure

```text
mindbloom
├── .github/workflows   CI pipeline (tests and frontend build)
├── backend
│   ├── __tests__       Jest and Supertest API tests
│   ├── middleware      auth and request validation
│   ├── models          Mongoose schemas
│   ├── routes          REST endpoints
│   ├── scripts         demo data seed script
│   ├── utils           helpers such as weekly insights logic
│   ├── app.js          Express app (importable for tests)
│   └── server.js       DB connection and server start
├── frontend
│   ├── public          manifest, service worker, and SPA redirects
│   ├── vercel.json     Vercel rewrite rules for React Router
│   └── src
│       ├── components  reusable UI pieces
│       ├── pages       route-level screens
│       └── App.js
└── screenshots
```

## Tech stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React, React Router, Axios, Recharts, Framer Motion, Vanilla CSS, Service Worker, Web App Manifest |
| **Backend** | Node.js, Express 5, MongoDB, Mongoose, JWT, bcryptjs, express-rate-limit |
| **Testing and CI** | Jest, Supertest, GitHub Actions |
| **Hosting** | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## Getting started

### Prerequisites
- Node.js 18 or newer
- A MongoDB Atlas cluster (or a local MongoDB instance)

### 1. Clone the repository
```bash
git clone https://github.com/megha1807/mindbloom.git
cd mindbloom
```

### 2. Start the backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, and CLIENT_URL
npm start
```

### 3. Start the frontend
```bash
cd frontend
npm install
cp .env.example .env
# Defaults to REACT_APP_API_URL=http://localhost:5000/api
npm start
```

| Service | URL |
| --- | --- |
| **Frontend** | `http://localhost:3000` (or `3001` if `3000` is busy) |
| **Backend** | `http://localhost:5000` |
| **Health check** | `http://localhost:5000/api/health` |

### 4. Optional: seed demo data
```bash
cd backend
npm run seed:demo
```
This creates a demo user with a week of moods and focus sessions, plus sample goals and study tasks. You can override the login with `DEMO_EMAIL` and `DEMO_PASSWORD`.

### Run the tests
```bash
cd backend
npm test
```

## Environment variables

### Backend (`backend/.env` or your Render dashboard)

| Variable | Description |
| --- | --- |
| `PORT` | Server port. Render sets this automatically. Defaults to `5000`. |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `CLIENT_URL` | Comma-separated allowed frontend origins, with no trailing slash (for example `https://mindbloom-xi-self.vercel.app`) |

### Frontend (`frontend/.env` or your Vercel dashboard)

| Variable | Description |
| --- | --- |
| `REACT_APP_API_URL` | Backend API base URL including `/api` (for example `https://mindbloom-api-j45n.onrender.com/api`) |

## API overview

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Service health check | Public |
| `POST` | `/api/auth/register` | Register a new account | Public |
| `POST` | `/api/auth/login` | Sign in and receive a JWT | Public |
| `GET`, `POST` | `/api/focus` | List or log focus sessions | JWT |
| `GET` | `/api/focus/count` | Total completed work sessions | JWT |
| `GET` | `/api/focus/analytics` | Daily focus session counts | JWT |
| `GET`, `POST` | `/api/moods` | List or log mood check-ins | JWT |
| `GET`, `POST`, `DELETE` | `/api/goals`, `/api/goals/:id` | Create, list, or delete goals | JWT |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/study`, `/api/study/:id` | Manage study planner tasks | JWT |
| `GET` | `/api/stats` | Sessions, goals, streak, and badges | JWT |
| `GET` | `/api/insights/weekly` | 7-day mood vs focus report | JWT |

All protected endpoints verify the JWT and scope reads, updates, and deletes to the signed-in user.

## Deployment

1. **Database:** create a MongoDB Atlas cluster and allow network access from anywhere (`0.0.0.0/0`) so Render can connect.
2. **Backend (Render):** create a Web Service with root directory `backend`, build command `npm install`, start command `npm start`, and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`.
3. **Frontend (Vercel):** import the repo with root directory `frontend` and set `REACT_APP_API_URL` to your Render URL plus `/api`. A rewrite rule in `vercel.json` keeps client-side routes working on refresh.
4. **Connect them:** set `CLIENT_URL` on Render to the final frontend origin and redeploy.

## Author

Built by Megha ([@megha1807](https://github.com/megha1807)).

> Note: MindBloom is a student productivity and wellness tool, not medical advice.

If you find this project useful, a star on the repo is always appreciated.
