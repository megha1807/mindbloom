const dns = require("node:dns");
if (process.platform === "win32") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const FocusSession = require("../models/FocusSession");
const Mood = require("../models/Mood");
const Goal = require("../models/Goal");
const StudyTask = require("../models/StudyTask");

const DEMO_NAME = process.env.DEMO_NAME || "MindBloom Demo";
const DEMO_EMAIL = (process.env.DEMO_EMAIL || "demo@mindbloom.app").toLowerCase();
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "Demo1234!";

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in environment");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);
    user = await User.create({
      name: DEMO_NAME,
      email: DEMO_EMAIL,
      password: hashedPassword,
    });
    console.log(`Created demo user: ${DEMO_EMAIL}`);
  } else {
    console.log(`Demo user already exists: ${DEMO_EMAIL}`);
  }

  // Replace previous demo records so re-running stays clean
  await Promise.all([
    FocusSession.deleteMany({ user: user._id }),
    Mood.deleteMany({ user: user._id }),
    Goal.deleteMany({ user: user._id }),
    StudyTask.deleteMany({ user: user._id }),
  ]);

  const tasks = await StudyTask.insertMany([
    { user: user._id, title: "Review Calculus derivatives", subject: "Math", completed: true },
    { user: user._id, title: "Implement JWT auth middleware", subject: "CS", completed: true },
    { user: user._id, title: "Read Chapter 4 — Cognitive Load", subject: "Psychology", completed: false },
    { user: user._id, title: "Practice React hooks exercises", subject: "CS", completed: false },
  ]);

  await Goal.insertMany([
    { user: user._id, name: "Weekly Deep Work Sprint", target: 12 },
    { user: user._id, name: "Exam Prep Pomodoro Goal", target: 20 },
  ]);

  const plan = [
    { daysAgo: 6, mood: "Calm", note: "Steady morning start", sessions: 2 },
    { daysAgo: 5, mood: "Happy", note: "Finished problem set early", sessions: 3 },
    { daysAgo: 4, mood: "Stressed", note: "Midterm deadline looming", sessions: 1 },
    { daysAgo: 3, mood: "Calm", note: "Breathing guide helped reset", sessions: 2 },
    { daysAgo: 2, mood: "Happy", note: "Great flow with rain soundscape", sessions: 4 },
    { daysAgo: 1, mood: "Stressed", note: "Lots of reading today", sessions: 1 },
    { daysAgo: 0, mood: "Happy", note: "Consistent streak going strong", sessions: 3 },
  ];

  const now = new Date();
  const moodDocs = [];
  const sessionDocs = [];

  for (const day of plan) {
    const baseDate = new Date(now);
    baseDate.setUTCHours(10, 0, 0, 0);
    baseDate.setUTCDate(baseDate.getUTCDate() - day.daysAgo);

    moodDocs.push({
      user: user._id,
      mood: day.mood,
      note: day.note,
      date: baseDate,
    });

    for (let i = 0; i < day.sessions; i += 1) {
      const completedAt = new Date(baseDate.getTime() + i * 45 * 60 * 1000);
      sessionDocs.push({
        user: user._id,
        type: "work",
        duration: 25,
        taskId: tasks[i % tasks.length]._id,
        completedAt,
      });
    }
  }

  await Mood.insertMany(moodDocs);
  await FocusSession.insertMany(sessionDocs);

  console.log(`Seeded ${moodDocs.length} moods, ${sessionDocs.length} focus sessions, 2 goals, 4 tasks.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
