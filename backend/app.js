const express = require("express");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");

const moodRoutes = require("./routes/moodRoutes");
const studyRoutes = require("./routes/studyRoutes");
const focusRoutes = require("./routes/focusRoutes");
const goalRoutes = require("./routes/goalRoutes");
const statsRoutes = require("./routes/statsRoutes");
const authRoutes = require("./routes/authRoutes");
const insightsRoutes = require("./routes/insightsRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

// Trust first proxy (needed for accurate rate-limit IPs on Render / Vercel proxies)
app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (process.env.NODE_ENV !== "production") {
  allowedOrigins.push("http://localhost:3000", "http://localhost:3001");
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, health checks, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "100kb" }));

// Rate limiters
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts, please try again later." },
});

// Health check for Render / uptime monitors
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/user/password", authLimiter);
app.use("/api/user/account", authLimiter);
app.use("/api/moods", moodRoutes);
app.use("/api/study", studyRoutes);
app.use("/api/focus", focusRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/insights", insightsRoutes);
app.use("/api/user", userRoutes);

// Handle CORS / unexpected errors cleanly
app.use((err, req, res, next) => {
  if (err && err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed by CORS" });
  }
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
