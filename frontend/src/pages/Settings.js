import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiBell,
  FiLock,
  FiDownload,
  FiTrash2,
} from "react-icons/fi";
import axios from "../api";
import "./Settings.css";

function Settings({ onLogout }) {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [focusReminder, setFocusReminder] = useState(false);
  const [moodReminder, setMoodReminder] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");

  const [profileMsg, setProfileMsg] = useState("");
  const [reminderMsg, setReminderMsg] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordErr, setPasswordErr] = useState("");
  const [deleteErr, setDeleteErr] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await axios.get("/user/me");
        setName(res.data.name || "");
        setEmail(res.data.email || "");
        setIsDemo(Boolean(res.data.isDemo));
        setFocusReminder(Boolean(res.data.preferences?.focusReminder));
        setMoodReminder(Boolean(res.data.preferences?.moodReminder));
      } catch (err) {
        if (err.response?.status === 401) {
          onLogout?.();
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [navigate, onLogout]);

  const handleSaveName = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    try {
      const res = await axios.put("/user/profile", { name });
      setName(res.data.name);
      setProfileMsg("Display name saved.");
    } catch (err) {
      setProfileMsg(err.response?.data?.message || "Could not update name.");
    }
  };

  const handleReminderToggle = async (field, nextValue) => {
    setReminderMsg("");

    // Request browser notification permission ONLY when the user turns a toggle ON
    if (nextValue) {
      if (typeof window === "undefined" || !("Notification" in window)) {
        setReminderMsg("Browser notifications are not supported on this device.");
        return;
      }
      if (Notification.permission === "default") {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setReminderMsg("Notification permission was not granted.");
          return;
        }
      } else if (Notification.permission === "denied") {
        setReminderMsg(
          "Notifications are blocked in your browser settings. Allow them to enable reminders."
        );
        return;
      }
    }

    const updatedPrefs = {
      focusReminder: field === "focusReminder" ? nextValue : focusReminder,
      moodReminder: field === "moodReminder" ? nextValue : moodReminder,
    };

    try {
      await axios.put("/user/profile", { preferences: updatedPrefs });
      setFocusReminder(updatedPrefs.focusReminder);
      setMoodReminder(updatedPrefs.moodReminder);
      setReminderMsg("Reminder preferences saved.");
    } catch {
      setReminderMsg("Could not save reminder preference.");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordErr("");
    try {
      await axios.put("/user/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordMsg("Password updated successfully.");
    } catch (err) {
      setPasswordErr(
        err.response?.data?.message || "Could not update password."
      );
    }
  };

  const handleExport = async (format) => {
    try {
      const res = await axios.get(`/user/export?format=${format}`, {
        responseType: format === "csv" ? "blob" : "json",
      });
      const blob =
        format === "csv"
          ? res.data
          : new Blob([JSON.stringify(res.data, null, 2)], {
              type: "application/json",
            });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mindbloom-export.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert("Could not export your data right now. Please try again.");
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleteErr("");
    if (!window.confirm("This permanently deletes your account and all MindBloom data. Continue?")) {
      return;
    }
    try {
      await axios.delete("/user/account", {
        data: { currentPassword: deletePassword },
      });
      if (onLogout) onLogout();
      else localStorage.removeItem("token");
      navigate("/");
    } catch (err) {
      setDeleteErr(err.response?.data?.message || "Could not delete account.");
    }
  };

  if (loading) {
    return (
      <div className="settings-container">
        <p className="loading-text">Loading settings…</p>
      </div>
    );
  }

  return (
    <div className="settings-container">
      <h2>Settings</h2>
      <p className="settings-sub">
        Manage your profile, reminders, privacy, and exported data.
      </p>

      {isDemo && (
        <div className="settings-demo-note glass-panel">
          You are signed in as the shared demo account (<code>{email}</code>).
          Password changes and account deletion are disabled to keep the demo
          available for everyone.
        </div>
      )}

      {/* Profile */}
      <section className="settings-card glass-panel">
        <h3 className="settings-card-title">
          <FiUser aria-hidden="true" /> Profile
        </h3>
        <form onSubmit={handleSaveName} className="settings-form">
          <div>
            <label htmlFor="settings-name">Display name</label>
            <input
              id="settings-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
            />
          </div>
          <div>
            <label htmlFor="settings-email">Email</label>
            <input id="settings-email" type="email" value={email} disabled />
          </div>
          {profileMsg && <p className="settings-ok">{profileMsg}</p>}
          <button type="submit" className="btn-primary">
            Save name
          </button>
        </form>
      </section>

      {/* Reminders */}
      <section className="settings-card glass-panel">
        <h3 className="settings-card-title">
          <FiBell aria-hidden="true" /> Browser reminders
        </h3>
        <p className="settings-help">
          Permission is only requested when you turn a reminder on. Browser
          reminders fire while MindBloom is open or installed.
        </p>
        <div className="toggle-row">
          <div>
            <strong>Daily focus reminder</strong>
            <span>Gentle evening nudge to start a Pomodoro session</span>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={focusReminder}
              onChange={(e) =>
                handleReminderToggle("focusReminder", e.target.checked)
              }
            />
            <span className="slider" />
          </label>
        </div>
        <div className="toggle-row">
          <div>
            <strong>Mood check-in reminder</strong>
            <span>Reminder to log how your day is feeling</span>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={moodReminder}
              onChange={(e) =>
                handleReminderToggle("moodReminder", e.target.checked)
              }
            />
            <span className="slider" />
          </label>
        </div>
        {reminderMsg && <p className="settings-ok">{reminderMsg}</p>}
      </section>

      {/* Password */}
      <section className="settings-card glass-panel">
        <h3 className="settings-card-title">
          <FiLock aria-hidden="true" /> Change password
        </h3>
        <form onSubmit={handlePasswordChange} className="settings-form">
          <div>
            <label htmlFor="current-pw">Current password</label>
            <input
              id="current-pw"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={isDemo}
              required
            />
          </div>
          <div>
            <label htmlFor="new-pw">New password</label>
            <input
              id="new-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isDemo}
              minLength={6}
              required
            />
          </div>
          {passwordErr && <p className="error">{passwordErr}</p>}
          {passwordMsg && <p className="settings-ok">{passwordMsg}</p>}
          <button type="submit" className="btn-primary" disabled={isDemo}>
            Update password
          </button>
        </form>
      </section>

      {/* Export */}
      <section className="settings-card glass-panel">
        <h3 className="settings-card-title">
          <FiDownload aria-hidden="true" /> Export your data
        </h3>
        <p className="settings-help">
          Download all of your moods, focus sessions, goals, and study tasks.
          Your password hash is never included.
        </p>
        <div className="export-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleExport("json")}
          >
            Download JSON
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleExport("csv")}
          >
            Download CSV
          </button>
        </div>
      </section>

      {/* Delete Account */}
      <section className="settings-card danger-card glass-panel">
        <h3 className="settings-card-title danger-title">
          <FiTrash2 aria-hidden="true" /> Delete account
        </h3>
        <p className="settings-help">
          Permanently removes your account and all moods, sessions, goals, and
          study tasks.
        </p>
        <form onSubmit={handleDeleteAccount} className="settings-form">
          <div>
            <label htmlFor="delete-pw">Confirm current password</label>
            <input
              id="delete-pw"
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              disabled={isDemo}
              required
            />
          </div>
          {deleteErr && <p className="error">{deleteErr}</p>}
          <button type="submit" className="btn-danger" disabled={isDemo}>
            Delete my account
          </button>
        </form>
      </section>

      <p className="wellness-disclaimer">
        MindBloom is a student productivity and wellness tool, not medical advice.
      </p>
    </div>
  );
}

export default Settings;
