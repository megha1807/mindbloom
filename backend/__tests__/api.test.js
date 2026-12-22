const request = require("supertest");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret";
process.env.CLIENT_URL = "https://mindbloom.example.com";

const app = require("../app");
const FocusSession = require("../models/FocusSession");
const Mood = require("../models/Mood");
const {
  buildWeeklyInsights,
  computeSmartInsights,
  buildFocusHeatmap,
} = require("../utils/weeklyInsights");

describe("MindBloom API", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("GET /api/health returns ok status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.timestamp).toBeDefined();
  });

  test("POST /api/auth/register rejects invalid email and short password", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "A",
      email: "not-an-email",
      password: "123",
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toBeDefined();
  });

  test("Protected routes return 401 when no token is provided", async () => {
    const res = await request(app).get("/api/insights/weekly");
    expect(res.status).toBe(401);
  });

  test("POST /api/moods validates allowed mood values", async () => {
    const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET);
    const res = await request(app)
      .post("/api/moods")
      .set("Authorization", `Bearer ${token}`)
      .send({ mood: "Sleepy" });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Mood must be one of/);
  });

  test("POST /api/focus rejects invalid duration", async () => {
    const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET);
    const res = await request(app)
      .post("/api/focus")
      .set("Authorization", `Bearer ${token}`)
      .send({ type: "work", duration: -10 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Duration/);
  });

  test("GET /api/insights/weekly correlates focus minutes with mood", async () => {
    const now = new Date();
    const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET);

    jest.spyOn(FocusSession, "find").mockReturnValue({
      lean: jest.fn().mockResolvedValue([
        { type: "work", duration: 25, completedAt: now },
        { type: "work", duration: 25, completedAt: now },
      ]),
    });

    jest.spyOn(Mood, "find").mockReturnValue({
      lean: jest.fn().mockResolvedValue([
        { mood: "Happy", date: now },
      ]),
    });

    const res = await request(app)
      .get("/api/insights/weekly")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.summary.totalFocusMinutes).toBe(50);
    expect(res.body.summary.totalSessions).toBe(2);
    expect(res.body.byMood[0]).toEqual({
      mood: "Happy",
      days: 1,
      avgFocusMinutes: 50,
    });
  });

  test("buildWeeklyInsights handles empty data gracefully", () => {
    const report = buildWeeklyInsights([], [], new Date("2026-12-21T00:00:00Z"));
    expect(report.daily).toHaveLength(7);
    expect(report.summary.totalFocusMinutes).toBe(0);
    expect(report.summary.avgMoodScore).toBeNull();
    expect(report.byMood).toEqual([]);
  });

  test("computeSmartInsights unlocks at 8+ sessions and respects timezone offset", () => {
    const locked = computeSmartInsights([
      { type: "work", duration: 25, completedAt: "2026-12-21T09:00:00Z" },
    ]);
    expect(locked.unlocked).toBe(false);
    expect(locked.minRequired).toBe(8);

    // 8 sessions at 15:30 UTC -> 21:00 IST (tzOffset = -330) -> Night bucket
    const sessions = Array.from({ length: 8 }, (_, i) => ({
      type: "work",
      duration: 45,
      completedAt: `2026-12-${String(14 + i).padStart(2, "0")}T15:30:00Z`,
    }));
    const unlocked = computeSmartInsights(sessions, -330);
    expect(unlocked.unlocked).toBe(true);
    expect(unlocked.totalAnalyzed).toBe(8);
    expect(unlocked.bestTimeOfDay.window).toBe("Night");
    expect(unlocked.bestSessionLength.minutes).toBe(45);
    expect(unlocked.suggestion).toMatch(/Based on 8 sessions/);
  });

  test("buildFocusHeatmap returns 84 days with scaled levels", () => {
    const now = new Date("2026-12-21T12:00:00Z");
    const map = buildFocusHeatmap(
      [{ type: "work", duration: 100, completedAt: now }],
      12,
      now
    );
    expect(map.days).toHaveLength(84);
    expect(map.activeDays).toBe(1);
    expect(map.totalMinutes).toBe(100);
    expect(map.days[map.days.length - 1].level).toBe(4);
  });
});
