import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { FiClock } from "react-icons/fi";
import axios from "../api";
import "./FocusTimer.css";

const SOUNDSCAPES = [
  { name: "🔇 Mute / Silence", url: "" },
  { name: "🌧 Rain Storm", url: "https://www.soundjay.com/nature/sounds/rain-07.mp3" },
  { name: "🌲 Forest Wind", url: "https://www.soundjay.com/nature/sounds/forest-wind-1.mp3" },
  { name: "☕ Cafe Ambient", url: "https://assets.mixkit.co/active_storage/sfx/936/936-84.wav" },
  { name: "🌊 Gentle Stream", url: "https://www.soundjay.com/nature/sounds/river-1.mp3" },
];

function FocusTimer() {
  const [searchParams] = useSearchParams();
  const rawMinutes = searchParams.get("minutes");
  const parsedMinutes = rawMinutes !== null ? parseInt(rawMinutes, 10) : NaN;
  const hasValidParam =
    rawMinutes !== null &&
    /^\d+$/.test(rawMinutes.trim()) &&
    Number.isInteger(parsedMinutes) &&
    parsedMinutes >= 5 &&
    parsedMinutes <= 120;
  const initialWorkMinutes = hasValidParam ? parsedMinutes : 25;

  const [workMinutes, setWorkMinutes] = useState(initialWorkMinutes);
  const [suggestedNote, setSuggestedNote] = useState("");
  const WORK_TIME = workMinutes * 60;
  const SHORT_BREAK = 5 * 60;
  const LONG_BREAK = 15 * 60;

  const [mode, setMode] = useState("work"); // work | short | long
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [selectedSound, setSelectedSound] = useState("");

  const timerRef = useRef(null);
  const ambientAudioRef = useRef(new Audio());

  const totalTime =
    mode === "work"
      ? WORK_TIME
      : mode === "short"
      ? SHORT_BREAK
      : LONG_BREAK;

  const token = localStorage.getItem("token");

  // Fetch active tasks from Study Planner
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await axios.get("/study");
        setTasks(res.data.filter((t) => !t.completed));
      } catch (err) {
        console.error("Error fetching tasks for FocusTimer", err);
      }
    };
    if (token) fetchTasks();
  }, [token]);

  // Fetch smart recommendation from user's history
  useEffect(() => {
    const fetchSuggestion = async () => {
      try {
        const tzOffset = new Date().getTimezoneOffset();
        const res = await axios.get(`/insights/smart?tzOffset=${tzOffset}`);
        if (res.data?.unlocked && res.data?.bestSessionLength) {
          const rec = Math.min(120, Math.max(5, parseInt(res.data.bestSessionLength.minutes, 10) || 25));
          setSuggestedNote(
            `Suggested: ${rec} min (based on ${res.data.totalAnalyzed} sessions — you tend to focus most in the ${res.data.bestTimeOfDay.window})`
          );
          if (!hasValidParam) {
            setWorkMinutes(rec);
            setTimeLeft((prev) => (prev === 25 * 60 ? rec * 60 : prev));
          }
        }
      } catch {
        // Non-critical recommendation; ignore silently
      }
    };
    if (token) fetchSuggestion();
  }, [token, hasValidParam]);

  // Spacebar shortcut to start/pause timer
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.code === "Space") {
        e.preventDefault();
        setIsRunning((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Ambient sound play/pause logic
  useEffect(() => {
    const audio = ambientAudioRef.current;
    if (selectedSound && isRunning) {
      audio.src = selectedSound;
      audio.loop = true;
      audio.volume = 0.5;
      audio.play().catch((e) => console.log("Audio play blocked", e));
    } else {
      audio.pause();
    }
  }, [selectedSound, isRunning]);

  // Cleanup audio on unmount
  useEffect(() => {
    const audio = ambientAudioRef.current;
    return () => {
      audio.pause();
    };
  }, []);

  // Sound notification when timer finishes
  const playSound = () => {
    const audio = new Audio(
      "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg"
    );
    audio.play();
  };

  const OFFLINE_QUEUE_KEY = "mindbloom_offline_sessions";

  // Flush any sessions completed while offline once the browser is back online
  useEffect(() => {
    const flushOfflineSessions = async () => {
      if (!navigator.onLine || !token) return;
      let queued = [];
      try {
        queued = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || "[]");
      } catch {
        return;
      }
      if (!Array.isArray(queued) || queued.length === 0) return;

      const remaining = [];
      for (const item of queued) {
        try {
          await axios.post("/focus", item);
        } catch {
          remaining.push(item);
        }
      }
      if (remaining.length > 0) {
        localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
      } else {
        localStorage.removeItem(OFFLINE_QUEUE_KEY);
      }
    };

    flushOfflineSessions();
    window.addEventListener("online", flushOfflineSessions);
    return () => window.removeEventListener("online", flushOfflineSessions);
  }, [token]);

  // Save session to backend (or queue locally when offline)
  const saveSession = async (type, duration) => {
    const payload = {
      type,
      duration,
      taskId: selectedTaskId || null,
    };

    if (!navigator.onLine) {
      const queued = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || "[]");
      queued.push(payload);
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queued));
      return;
    }

    try {
      await axios.post("/focus", payload);
    } catch (err) {
      console.error("Error saving session; queuing offline", err);
      const queued = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || "[]");
      queued.push(payload);
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queued));
    }
  };

  // Timer Logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }

    if (timeLeft === 0) {
      clearInterval(timerRef.current);
      setIsRunning(false);
      playSound();

      if (mode === "work") {
        const newSessionCount = sessions + 1;
        setSessions(newSessionCount);

        // Save work session using the active work duration
        saveSession("work", workMinutes);

        if (newSessionCount % 4 === 0) {
          setMode("long");
          setTimeLeft(LONG_BREAK);
          alert("🌿 4 Sessions Completed! Take a Long Break.");
        } else {
          setMode("short");
          setTimeLeft(SHORT_BREAK);
          alert("☕ Work Session Complete! Take a Short Break.");
        }
      } else {
        setMode("work");
        setTimeLeft(WORK_TIME);
        alert("🚀 Break Over! Back to Work.");
      }
    }

    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, timeLeft]);

  // Format Time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Reset
  const handleReset = () => {
    clearInterval(timerRef.current);
    setIsRunning(false);
    setMode("work");
    setTimeLeft(WORK_TIME);
    ambientAudioRef.current.pause();
  };

  // Circle Progress (Radius=88, Circumference=553)
  const RING_RADIUS = 88;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  const progress = ((totalTime - timeLeft) / totalTime) * RING_CIRCUMFERENCE;

  return (
    <div className="timer-container">
      <div className="timer-card glass-panel">
        <h2 className="tool-title">
          <FiClock aria-hidden="true" /> Focus Timer
        </h2>
        <p className="timer-sub">Gently drift into deep work sessions</p>
        {suggestedNote && (
          <p className="timer-suggestion">{suggestedNote}</p>
        )}

        {/* Mode Buttons */}
        <div className="mode-buttons">
          <button
            className={mode === "work" ? "active" : ""}
            onClick={() => {
              setMode("work");
              setTimeLeft(WORK_TIME);
              setIsRunning(false);
            }}
          >
            Work Session
          </button>

          <button
            className={mode === "short" ? "active" : ""}
            onClick={() => {
              setMode("short");
              setTimeLeft(SHORT_BREAK);
              setIsRunning(false);
            }}
          >
            Short Break
          </button>

          <button
            className={mode === "long" ? "active" : ""}
            onClick={() => {
              setMode("long");
              setTimeLeft(LONG_BREAK);
              setIsRunning(false);
            }}
          >
            Long Break
          </button>
        </div>

        {/* Circular Timer */}
        <div className="circle-wrapper">
          <svg width="210" height="210" viewBox="0 0 210 210">
            <circle
              cx="105"
              cy="105"
              r={RING_RADIUS}
              stroke="rgba(91, 138, 110, 0.16)"
              strokeWidth="12"
              fill="none"
            />
            <circle
              cx="105"
              cy="105"
              r={RING_RADIUS}
              stroke="url(#sage-timer-grad)"
              strokeWidth="12"
              fill="none"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE - progress}
              strokeLinecap="round"
              transform="rotate(-90 105 105)"
              style={{ transition: "stroke-dashoffset 0.5s ease" }}
            />
            <defs>
              <linearGradient id="sage-timer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6fa182" />
                <stop offset="100%" stopColor="#3f6b53" />
              </linearGradient>
            </defs>
          </svg>
          <div className="time-text">{formatTime(timeLeft)}</div>
        </div>

        {/* Task Selector (Only during work mode) */}
        {mode === "work" && (
          <div className="timer-setting">
            <label htmlFor="task-select">Focusing on:</label>
            <select
              id="task-select"
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
            >
              <option value="">General Focus Session</option>
              {tasks.map((task) => (
                <option key={task._id} value={task._id}>
                  {task.title} ({task.subject || "No Subject"})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Soundscape Selector */}
        <div className="timer-setting">
          <label htmlFor="sound-select">Background Soundscape:</label>
          <select
            id="sound-select"
            value={selectedSound}
            onChange={(e) => setSelectedSound(e.target.value)}
          >
            {SOUNDSCAPES.map((sound) => (
              <option key={sound.url} value={sound.url}>
                {sound.name}
              </option>
            ))}
          </select>
        </div>

        {/* Controls */}
        <div className="timer-buttons">
          {!isRunning ? (
            <button className="btn-primary" onClick={() => setIsRunning(true)}>Start Session</button>
          ) : (
            <button className="btn-secondary" onClick={() => setIsRunning(false)}>Pause Session</button>
          )}

          <button onClick={handleReset} className="btn-danger">
            Reset
          </button>
        </div>

        <div className="session-count">
          Completed Sessions Today: <span>{sessions}</span>
          <p className="timer-hint">Tip: press Space to start or pause</p>
        </div>
      </div>
    </div>
  );
}

export default FocusTimer;