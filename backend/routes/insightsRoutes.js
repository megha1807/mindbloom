const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const FocusSession = require("../models/FocusSession");
const Mood = require("../models/Mood");
const { buildWeeklyInsights } = require("../utils/weeklyInsights");

// GET /api/insights/weekly
router.get("/weekly", verifyToken, async (req, res) => {
  try {
    const now = new Date();
    const start = new Date(now);
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - 6);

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

    res.json(buildWeeklyInsights(sessions, moods, now));
  } catch (err) {
    console.error("Weekly insights error:", err);
    res.status(500).json({ message: "Error generating weekly insights" });
  }
});

module.exports = router;
