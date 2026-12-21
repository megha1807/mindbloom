import React, { useState, useEffect } from "react";
import axios from "../api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const MOODS = [
  { name: "Happy", emoji: "😊" },
  { name: "Calm", emoji: "😌" },
  { name: "Stressed", emoji: "😫" },
  { name: "Sad", emoji: "😢" },
];

function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState("");
  const [note, setNote] = useState("");
  const [moods, setMoods] = useState([]);

  const token = localStorage.getItem("token");

  const fetchMoods = async () => {
    try {
      const res = await axios.get("/moods", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMoods(res.data);
    } catch (err) {
      console.error("Error fetching moods", err);
    }
  };

  useEffect(() => {
    fetchMoods();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMood) return;

    try {
      await axios.post(
        "/moods",
        { mood: selectedMood, note },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSelectedMood("");
      setNote("");
      fetchMoods();
    } catch (err) {
      console.error("Error saving mood", err);
    }
  };

  // Prepare chart data
  const moodCount = { Happy: 0, Calm: 0, Stressed: 0, Sad: 0 };
  moods.forEach((m) => {
    if (moodCount[m.mood] !== undefined) {
      moodCount[m.mood]++;
    }
  });

  const chartData = Object.keys(moodCount).map((key) => ({
    mood: key,
    count: moodCount[key],
  }));

  // Analyze dominant mood
  const getWellnessAdvice = () => {
    let dominant = "Happy";
    let max = -1;
    Object.keys(moodCount).forEach((k) => {
      if (moodCount[k] > max) {
        max = moodCount[k];
        dominant = k;
      }
    });

    if (max === 0) return "Log your mood to receive personalized wellness advice.";

    switch (dominant) {
      case "Happy":
        return "You're doing great! Keep up this positive energy and share your vibes with peers. 🌟";
      case "Calm":
        return "A calm mind is perfect for deep work. Ideal time to tackle your hardest tasks! 🌲";
      case "Stressed":
        return "Stressing out? Try our 1-minute breathing exercise on the Home screen to recenter. 🧘";
      case "Sad":
        return "Be kind to yourself today. Take a light walk or listen to a soundscape. It's okay to rest. ❤️";
      default:
        return "Keep focus session tracking to align your energy and routines.";
    }
  };

  return (
    <div style={{ padding: "36px 24px 60px", maxWidth: "1000px", margin: "auto" }}>
      <h2 style={{ textAlign: "center", marginBottom: "8px", fontSize: "2.2rem", color: "var(--text)" }}>
        Mood Tracker
      </h2>
      <p style={{ textAlign: "center", color: "var(--muted)", marginBottom: "32px", fontSize: "0.98rem" }}>
        Notice how your emotional wellness aligns with your study rhythm.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
        {/* LEFT COLUMN: LOG MOOD & ADVICE */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div className="glass-panel" style={{ padding: "28px" }}>
            <h3 style={{ marginBottom: "16px", fontSize: "1.25rem" }}>How are you feeling today?</h3>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                {MOODS.map((m) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setSelectedMood(m.name)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "6px",
                      padding: "12px 6px",
                      borderRadius: "14px",
                      background: selectedMood === m.name ? "var(--surface-soft)" : "#fbfaf6",
                      border: `1px solid ${selectedMood === m.name ? "var(--accent)" : "var(--border)"}`,
                      color: "var(--text)",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <span style={{ fontSize: "1.7rem" }}>{m.emoji}</span>
                    <span style={{ fontSize: "0.78rem", fontWeight: "600", color: selectedMood === m.name ? "var(--accent-dark)" : "var(--muted)" }}>{m.name}</span>
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="mood-note">Personal Note</label>
                <input
                  id="mood-note"
                  type="text"
                  placeholder="What is shaping your mood today? (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: "100%" }}>
                Save mood log
              </button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: "24px", background: "var(--surface-soft)", borderColor: "rgba(91, 138, 110, 0.24)" }}>
            <h4 style={{ color: "var(--accent-dark)", fontSize: "0.76rem", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>
              Wellness reflection
            </h4>
            <p style={{ fontSize: "0.95rem", lineHeight: "1.55", color: "var(--text)" }}>
              {getWellnessAdvice()}
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: ANALYTICS & HISTORY */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div className="glass-panel" style={{ padding: "28px" }}>
            <h3 style={{ marginBottom: "18px", fontSize: "1.25rem" }}>Mood distribution</h3>
            <div style={{ width: "100%", height: "210px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="mood" stroke="#6b8074" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6b8074" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#ffffff",
                      border: "1px solid rgba(60, 90, 70, 0.16)",
                      borderRadius: "12px",
                      boxShadow: "0 8px 24px rgba(36, 54, 44, 0.1)",
                    }}
                    labelStyle={{ color: "#24362c", fontWeight: 600 }}
                  />
                  <defs>
                    <linearGradient id="sage-bar-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6fa182" />
                      <stop offset="100%" stopColor="#3f6b53" />
                    </linearGradient>
                  </defs>
                  <Bar dataKey="count" fill="url(#sage-bar-grad)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: "28px", flex: 1, maxHeight: "320px", display: "flex", flexDirection: "column" }}>
            <h3 style={{ marginBottom: "16px", fontSize: "1.25rem" }}>Recent mood logs</h3>
            <div style={{ overflowY: "auto", flex: 1, paddingRight: "4px" }}>
              {moods.length === 0 ? (
                <p style={{ color: "var(--muted)", fontSize: "0.9rem", fontStyle: "italic" }}>No entries logged yet.</p>
              ) : (
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {moods.map((m) => {
                    const moodObj = MOODS.find((item) => item.name === m.mood);
                    return (
                      <li
                        key={m._id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "12px 14px",
                          background: "#fbfaf6",
                          border: "1px solid var(--border)",
                          borderRadius: "12px",
                        }}
                      >
                        <div>
                          <span style={{ fontSize: "1.2rem", marginRight: "10px" }}>
                            {moodObj ? moodObj.emoji : "😊"}
                          </span>
                          <strong style={{ fontSize: "0.92rem", color: "var(--text)" }}>{m.mood}</strong>
                          <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: "2px" }}>
                            {m.note || "No notes"}
                          </p>
                        </div>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                          {new Date(m.date).toLocaleDateString()}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MoodTracker;