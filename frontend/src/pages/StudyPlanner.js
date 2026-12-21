import React, { useEffect, useState } from "react";
import { FiBookOpen, FiTrash2, FiCheck } from "react-icons/fi";
import axios from "../api";
import "./StudyPlanner.css";

function StudyPlanner() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");

  const fetchTasks = async () => {
    try {
      const res = await axios.get("/study");
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching study tasks", err);
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title) return;

    try {
      await axios.post("/study", { title, subject: subject || "General" });

      setTitle("");
      setSubject("");
      fetchTasks();
    } catch (err) {
      console.error("Error adding task", err);
    }
  };

  const toggleTask = async (id) => {
    try {
      await axios.put(`/study/${id}`, {});
      fetchTasks();
    } catch (err) {
      console.error("Error toggling task status", err);
    }
  };

  const deleteTask = async (e, id) => {
    e.stopPropagation(); // prevent toggling completion when clicking delete
    try {
      await axios.delete(`/study/${id}`);
      fetchTasks();
    } catch (err) {
      console.error("Error deleting task", err);
    }
  };

  const getSubjectStyle = (subj) => {
    const s = subj.toLowerCase().trim();
    if (s.includes("code") || s.includes("cs") || s.includes("prog")) {
      return { backgroundColor: "#eef3e8", color: "#3f6b53" }; // sage
    }
    if (s.includes("math") || s.includes("calc")) {
      return { backgroundColor: "#e3ece0", color: "#2d523e" }; // deep sage
    }
    if (s.includes("psych") || s.includes("english") || s.includes("write") || s.includes("lit")) {
      return { backgroundColor: "#fbe9dc", color: "#a55833" }; // warm peach
    }
    if (s.includes("science") || s.includes("physics") || s.includes("chem")) {
      return { backgroundColor: "#e6f0e6", color: "#3d6a4c" }; // moss
    }
    return { backgroundColor: "#f3ece0", color: "#6b5d47" }; // warm sand
  };

  return (
    <div className="planner-container">
      <div className="planner-card glass-panel">
        <h2 className="tool-title">
          <FiBookOpen aria-hidden="true" /> Study Planner
        </h2>
        <p className="planner-sub">Map your daily study goals and checklist</p>

        <form onSubmit={addTask} className="task-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="Task Title (e.g., Read Chapter 4)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <input
              type="text"
              placeholder="Subject (e.g., Math, Science)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary">Add Task</button>
        </form>

        <div className="task-list">
          <h3 className="list-title">My Checklist ({tasks.filter(t => !t.completed).length} active)</h3>
          
          {tasks.length === 0 && (
            <p className="empty-text">Your list is clean. Add a task above to start!</p>
          )}

          {tasks.map((task) => (
            <div
              key={task._id}
              className={`task-item glass-panel ${task.completed ? "completed" : ""}`}
              onClick={() => toggleTask(task._id)}
            >
              <div className="task-checkbox">
                {task.completed ? <FiCheck size={14} /> : ""}
              </div>

              <div className="task-details">
                <h4>{task.title}</h4>
                <span
                  className="subject-badge"
                  style={getSubjectStyle(task.subject || "General")}
                >
                  {task.subject || "General"}
                </span>
              </div>

              <button
                className="task-delete-btn"
                onClick={(e) => deleteTask(e, task._id)}
                title="Delete Task"
                aria-label="Delete Task"
              >
                <FiTrash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StudyPlanner;