const express = require("express");
const router = express.Router();

const FocusSession = require("../models/FocusSession");
const Goal = require("../models/Goal");
const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");

const getBadges = require("../utils/badges");


router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const [sessions, goals, user] = await Promise.all([
      FocusSession.countDocuments({ user: userId }),
      Goal.countDocuments({ user: userId }),
      User.findById(userId).select("name").lean(),
    ]);

    const streak = Math.floor(sessions / 2);
    const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : "there";

    const stats = {
      sessions,
      goals,
      streak,
    };

    const badges = getBadges(stats);

    res.json({
      ...stats,
      badges,
      userName: firstName,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;