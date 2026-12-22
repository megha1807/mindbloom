const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const FocusSession = require("../models/FocusSession");
const Mood = require("../models/Mood");
const {
  buildWeeklyInsights,
  buildFocusHeatmap,
  computeSmartInsights,
} = require("../utils/weeklyInsights");

const parseTzOffset = (raw) => {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(-840, Math.min(840, Math.trunc(n)));
};

// GET /api/insights/weekly
router.get("/weekly", verifyToken, async (req, res) => {
  try {
    const tzOffset = parseTzOffset(req.query.tzOffset);
    const now = new Date();
    const start = new Date(now);
    // Extra 1-day buffer so timezone offsets never clip the oldest day
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - 7);

    const [sessions, moods] = await Promise.all([
      FocusSession.find({
        user: req.userId,
        type: "work",
        completedAt: { $gte: start },
      }).lean(),
      Mood.find({
        user: req.userId,
        date: { $gte: start },
      }).lean(),
    ]);

    res.json(buildWeeklyInsights(sessions, moods, now, tzOffset));
  } catch (err) {
    console.error("Weekly insights error:", err);
    res.status(500).json({ message: "Error generating weekly insights" });
  }
});

// GET /api/insights/smart
router.get("/smart", verifyToken, async (req, res) => {
  try {
    const tzOffset = parseTzOffset(req.query.tzOffset);
    const sessions = await FocusSession.find({
      user: req.userId,
      type: "work",
    }).lean();

    res.json(computeSmartInsights(sessions, tzOffset));
  } catch (err) {
    console.error("Smart insights error:", err);
    res.status(500).json({ message: "Error computing smart insights" });
  }
});

// GET /api/insights/heatmap?weeks=12
router.get("/heatmap", verifyToken, async (req, res) => {
  try {
    const tzOffset = parseTzOffset(req.query.tzOffset);
    const weeks = Math.min(26, Math.max(4, Number(req.query.weeks) || 12));
    const now = new Date();
    const start = new Date(now);
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - weeks * 7);

    const sessions = await FocusSession.find({
      user: req.userId,
      type: "work",
      completedAt: { $gte: start },
    }).lean();

    res.json(buildFocusHeatmap(sessions, weeks, now, tzOffset));
  } catch (err) {
    console.error("Heatmap error:", err);
    res.status(500).json({ message: "Error building focus heatmap" });
  }
});

module.exports = router;
