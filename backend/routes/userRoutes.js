const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const User = require("../models/User");
const FocusSession = require("../models/FocusSession");
const Mood = require("../models/Mood");
const Goal = require("../models/Goal");
const StudyTask = require("../models/StudyTask");

const getDemoEmail = () =>
  (process.env.DEMO_EMAIL || "demo@mindbloom.app").trim().toLowerCase();

const isDemoUser = (user) =>
  Boolean(user && user.email && user.email.toLowerCase() === getDemoEmail());

const csvEscape = (val) => {
  if (val === null || val === undefined) return "";
  let str = String(val);
  // Prevent CSV/Excel formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
};

// GET /api/user/me
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password").lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      isDemo: isDemoUser(user),
      preferences: {
        focusReminder: Boolean(user.preferences?.focusReminder),
        moodReminder: Boolean(user.preferences?.moodReminder),
      },
    });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ message: "Error loading profile" });
  }
});

// PUT /api/user/profile (edit name and/or reminder preferences)
router.put("/profile", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { name, preferences } = req.body || {};

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({ message: "Name must be at least 2 characters" });
      }
      user.name = name.trim().slice(0, 80);
    }

    if (preferences && typeof preferences === "object") {
      user.preferences = {
        focusReminder:
          typeof preferences.focusReminder === "boolean"
            ? preferences.focusReminder
            : Boolean(user.preferences?.focusReminder),
        moodReminder:
          typeof preferences.moodReminder === "boolean"
            ? preferences.moodReminder
            : Boolean(user.preferences?.moodReminder),
      };
    }

    await user.save();

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      isDemo: isDemoUser(user),
      preferences: {
        focusReminder: Boolean(user.preferences?.focusReminder),
        moodReminder: Boolean(user.preferences?.moodReminder),
      },
    });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Error updating profile" });
  }
});

// PUT /api/user/password
router.put("/password", verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || typeof currentPassword !== "string") {
      return res.status(400).json({ message: "Current password is required" });
    }
    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (isDemoUser(user)) {
      return res
        .status(403)
        .json({ message: "Password cannot be changed on the demo account" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ message: "Error changing password" });
  }
});

// GET /api/user/export?format=json|csv
router.get("/export", verifyToken, async (req, res) => {
  try {
    const format = (req.query.format || "json").toLowerCase();
    const user = await User.findById(req.userId).select("-password").lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const [focusSessions, moods, goals, studyTasks] = await Promise.all([
      FocusSession.find({ user: req.userId }).lean(),
      Mood.find({ user: req.userId }).lean(),
      Goal.find({ user: req.userId }).lean(),
      StudyTask.find({ user: req.userId }).lean(),
    ]);

    const safeProfile = {
      id: user._id,
      name: user.name,
      email: user.email,
      preferences: user.preferences || { focusReminder: false, moodReminder: false },
    };

    if (format === "csv") {
      const rows = [["collection", "date", "type_or_mood", "title_or_note", "value", "completed"].join(",")];
      for (const s of focusSessions) {
        rows.push(
          ["focusSession", s.completedAt ? new Date(s.completedAt).toISOString() : "", s.type, "", s.duration ?? "", ""]
            .map(csvEscape)
            .join(",")
        );
      }
      for (const m of moods) {
        rows.push(
          ["mood", m.date ? new Date(m.date).toISOString() : "", m.mood, m.note || "", "", ""]
            .map(csvEscape)
            .join(",")
        );
      }
      for (const g of goals) {
        rows.push(
          ["goal", g.createdAt ? new Date(g.createdAt).toISOString() : "", "goal", g.name || "", g.target ?? "", ""]
            .map(csvEscape)
            .join(",")
        );
      }
      for (const t of studyTasks) {
        rows.push(
          ["studyTask", t.date ? new Date(t.date).toISOString() : "", t.subject || "", t.title || "", "", t.completed]
            .map(csvEscape)
            .join(",")
        );
      }

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="mindbloom-export.csv"');
      return res.send(rows.join("\n"));
    }

    res.setHeader("Content-Disposition", 'attachment; filename="mindbloom-export.json"');
    return res.json({
      exportedAt: new Date().toISOString(),
      user: safeProfile,
      focusSessions,
      moods,
      goals,
      studyTasks,
    });
  } catch (err) {
    console.error("Export data error:", err);
    res.status(500).json({ message: "Error exporting data" });
  }
});

// DELETE /api/user/account
router.delete("/account", verifyToken, async (req, res) => {
  try {
    const { currentPassword } = req.body || {};

    if (!currentPassword || typeof currentPassword !== "string") {
      return res.status(400).json({ message: "Current password is required" });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (isDemoUser(user)) {
      return res
        .status(403)
        .json({ message: "The demo account cannot be deleted" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    await Promise.all([
      FocusSession.deleteMany({ user: user._id }),
      Mood.deleteMany({ user: user._id }),
      Goal.deleteMany({ user: user._id }),
      StudyTask.deleteMany({ user: user._id }),
      User.findByIdAndDelete(user._id),
    ]);

    res.json({ message: "Account and all associated data deleted" });
  } catch (err) {
    console.error("Delete account error:", err);
    res.status(500).json({ message: "Error deleting account" });
  }
});

module.exports = router;
