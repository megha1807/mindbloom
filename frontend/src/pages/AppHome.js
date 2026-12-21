import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiZap, FiClock, FiTarget, FiBookOpen, FiSmile } from "react-icons/fi";
import "./AppHome.css";

const AFFIRMATIONS = [
  "You are capable of doing hard things. Take it one step at a time.",
  "Focus is a muscle. Every quiet minute builds it stronger.",
  "Progress matters more than perfection. Aim for steady, calm effort.",
  "Deep breath in, slow breath out. You have time for what matters.",
  "Rest is part of the work. Protect your breaks as much as your sprints.",
  "Small consistent sessions beat cramming every single time.",
];

function AppHome({ stats, loading }) {
  const [affirmation, setAffirmation] = useState("");
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState("Inhale"); // Inhale | Hold | Exhale
  const [breathSeconds, setBreathSeconds] = useState(4);
  const [leafMissing, setLeafMissing] = useState(false);
  const [emptyImgMissing, setEmptyImgMissing] = useState(false);

  useEffect(() => {
    const dayIndex = new Date().getDate() % AFFIRMATIONS.length;
    setAffirmation(AFFIRMATIONS[dayIndex]);
  }, []);

  // Breathing Guide loop (4s Inhale, 7s Hold, 8s Exhale)
  useEffect(() => {
    let interval = null;
    if (breathingActive) {
      interval = setInterval(() => {
        setBreathSeconds((prev) => {
          if (prev <= 1) {
            if (breathPhase === "Inhale") {
              setBreathPhase("Hold");
              return 7;
            } else if (breathPhase === "Hold") {
              setBreathPhase("Exhale");
              return 8;
            } else {
              setBreathPhase("Inhale");
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setBreathPhase("Inhale");
      setBreathSeconds(4);
    }
    return () => clearInterval(interval);
  }, [breathingActive, breathPhase]);

  // Request notification permission
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    const interval = setInterval(() => {
      const now = new Date();
      if (now.getHours() === 19 && now.getMinutes() === 0) {
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Focus Reminder", {
            body: "Time to start a focus session on MindBloom!",
            icon: "/logo192.png",
          });
        }
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good morning";
    if (hr < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="app-container">
      {/* HERO CARD WITH LEFT-ALIGNED GREETING */}
      <section
        className="app-hero-card"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(247, 241, 227, 0.96) 0%, rgba(247, 241, 227, 0.6) 45%, rgba(247, 241, 227, 0) 70%), url(${process.env.PUBLIC_URL}/images/hero.webp), radial-gradient(circle at 82% 45%, rgba(242, 184, 150, 0.45) 0%, rgba(238, 243, 232, 0.95) 55%, #f7f1e3 100%)`,
          backgroundPosition: "right center",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="app-hero-copy">
          <p className="current-date">{new Date().toDateString()}</p>
          <h1>
            {getGreeting()}, {stats.userName || "there"}
          </h1>
          <p className="affirmation-inline">“{affirmation}”</p>
          <div className="app-hero-actions">
            <Link to="/focus" className="btn btn-primary">
              Start focus session
            </Link>
            <Link to="/dashboard" className="btn btn-secondary">
              View weekly insights
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <p className="loading-text">Gathering your statistics…</p>
      ) : (
        <div className="dashboard-grid">
          {/* STATS CARDS */}
          <div className="stats-container">
            <h3 className="section-title">Focus overview</h3>
            <div className="app-stats">
              <div className="stat-card stat-card-warm glass-panel">
                <div className="stat-icon stat-icon-warm" aria-hidden="true">
                  <FiZap />
                </div>
                <h2>{stats.streak}</h2>
                <p>Day Streak</p>
              </div>

              <div className="stat-card glass-panel">
                <div className="stat-icon" aria-hidden="true">
                  <FiClock />
                </div>
                <h2>{stats.sessions}</h2>
                <p>Focus Sessions</p>
              </div>

              <div className="stat-card glass-panel">
                <div className="stat-icon" aria-hidden="true">
                  <FiTarget />
                </div>
                <h2>{stats.goals}</h2>
                <p>Active Goals</p>
              </div>
            </div>

            {stats.sessions === 0 ? (
              <div className="empty-state">
                {!emptyImgMissing && (
                  <img
                    src="/images/empty-sessions.webp"
                    alt="No focus sessions yet"
                    className="empty-state-img"
                    onError={() => setEmptyImgMissing(true)}
                  />
                )}
                <h4>Ready for your first sprint?</h4>
                <p>
                  Complete one 25-minute focus session to start building your
                  streak and weekly insights.
                </p>
                <Link to="/focus" className="btn btn-primary">
                  Open Focus Timer
                </Link>
              </div>
            ) : (
              <div className="home-quick-card glass-panel">
                <div className="home-quick-head">
                  <h4>Quick jump</h4>
                  <span>Keep today gentle and focused</span>
                </div>
                <div className="home-quick-links">
                  <Link to="/study" className="home-quick-pill">
                    <FiBookOpen aria-hidden="true" /> Study Planner
                  </Link>
                  <Link to="/moodtracker" className="home-quick-pill">
                    <FiSmile aria-hidden="true" /> Mood Check-in
                  </Link>
                  <Link to="/goals" className="home-quick-pill">
                    <FiTarget aria-hidden="true" /> Goals
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* WELLNESS CORNER (Breathing Guide) */}
          <div
            className="wellness-corner"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, rgba(238, 243, 232, 0.85) 100%), url(${process.env.PUBLIC_URL}/images/breathing-bg.webp), radial-gradient(circle at 50% 45%, #d6e6d1 0%, #eef3e8 65%)`,
            }}
          >
            <h3>Mindful breathing</h3>
            <p className="wellness-desc">
              Take a calm 4-7-8 pause before diving into your next task.
            </p>

            <div className="breathing-session">
              <div
                className={`breathing-circle-outer ${
                  breathingActive ? breathPhase.toLowerCase() : "idle"
                }`}
              >
                <div className="breathing-circle-inner">
                  <span className="breath-action">
                    {breathingActive ? breathPhase : "Ready?"}
                  </span>
                  {breathingActive && (
                    <span className="breath-count">{breathSeconds}s</span>
                  )}
                </div>
              </div>

              <button
                className={`btn ${
                  breathingActive ? "btn-secondary" : "btn-primary"
                }`}
                onClick={() => setBreathingActive(!breathingActive)}
              >
                {breathingActive ? "Stop exercise" : "Start 4-7-8 breathing"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS */}
      <section className="badges-section glass-panel">
        <div className="badges-header">
          <div>
            <h3>Your achievements</h3>
            <p className="badges-desc">
              Keep completing focus sessions to unlock more botanical badges.
            </p>
          </div>
        </div>

        <div className="badges-grid">
          {stats.badges && stats.badges.length > 0 ? (
            stats.badges.map((badge, index) => {
              const cleanBadge = String(badge).replace(/^[^\w]+/, "").trim();
              return (
                <div key={index} className="badge-item">
                  {index === 0 && !leafMissing ? (
                    <img
                      src="/images/badge-leaf.webp"
                      alt="Achievement leaf badge"
                      className="badge-leaf-img"
                      onError={() => setLeafMissing(true)}
                    />
                  ) : (
                    <span className="badge-icon" aria-hidden="true">
                      {index === 1 ? <FiZap /> : <FiTarget />}
                    </span>
                  )}
                  <span className="badge-text">{cleanBadge || badge}</span>
                </div>
              );
            })
          ) : (
            <p className="empty-badges">
              No achievements yet. Start your first focus session to earn your leaf badge!
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default AppHome;
