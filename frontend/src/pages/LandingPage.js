import React from "react";
import { Link } from "react-router-dom";
import { FiClock, FiBarChart2, FiBookOpen } from "react-icons/fi";
import "./Landing.css";

function LandingPage() {
  return (
    <div className="landing-container">
      <section
        className="landing-hero-card"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(247, 241, 227, 0.96) 0%, rgba(247, 241, 227, 0.6) 45%, rgba(247, 241, 227, 0) 70%), url(${process.env.PUBLIC_URL}/images/hero.webp), radial-gradient(circle at 82% 45%, rgba(242, 184, 150, 0.45) 0%, rgba(238, 243, 232, 0.95) 55%, #f7f1e3 100%)`,
          backgroundPosition: "right center",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="landing-hero-copy">
          <div className="landing-badge">Calm focus &amp; wellness for students</div>
          <h1>
            Grow your focus with <span>MindBloom</span>
          </h1>
          <p>
            A gentle study workstation that pairs Pomodoro focus sessions,
            mood check-ins, and weekly insights so you can see how you actually
            do your best work.
          </p>
          <div className="landing-buttons">
            <Link to="/register" className="btn btn-primary">
              Start free
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <section className="landing-showcase">
        <div className="showcase-card glass-panel">
          <span className="showcase-icon" aria-hidden="true">
            <FiClock />
          </span>
          <h4>Offline Focus Timer</h4>
          <p>
            Pomodoro sprints with ambient rain, forest, and stream loops that
            keep working even offline and sync when you reconnect.
          </p>
        </div>

        <div className="showcase-card glass-panel">
          <span className="showcase-icon" aria-hidden="true">
            <FiBarChart2 />
          </span>
          <h4>Mood vs. Focus Insights</h4>
          <p>
            Weekly reports correlate your mood scores with focused minutes so
            you can spot the routines that help you study calmly.
          </p>
        </div>

        <div className="showcase-card glass-panel">
          <span className="showcase-icon" aria-hidden="true">
            <FiBookOpen />
          </span>
          <h4>Study Planner &amp; Goals</h4>
          <p>
            Link tasks directly to focus sessions, set weekly targets, and
            build steady streaks without burnout.
          </p>
        </div>
      </section>

      <section className="landing-note-strip">
        <div className="note-item">
          <strong>4-7-8</strong>
          <span>Guided breathing built into Home</span>
        </div>
        <div className="note-item">
          <strong>7-day</strong>
          <span>Mood-to-focus correlation report</span>
        </div>
        <div className="note-item">
          <strong>PWA</strong>
          <span>Installable &amp; offline-ready timer</span>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
