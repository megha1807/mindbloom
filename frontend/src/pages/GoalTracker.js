import React, { useState, useEffect } from "react";
import { FiTarget } from "react-icons/fi";
import axios from "../api";
import "./GoalTracker.css";

function GoalTracker() {
  const [goals, setGoals] = useState([]);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    fetchGoals();
    fetchSessionCount();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await axios.get("/goals");
      setGoals(res.data);
    } catch (err) {
      console.error("Error fetching goals", err);
      if (err.response && err.response.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }
  };

  const fetchSessionCount = async () => {
    try {
      const res = await axios.get("/focus/count");
      setSessionCount(res.data.count);
    } catch (err) {
      console.error("Error fetching focus count", err);
    }
  };

  const createGoal = async () => {
    if (!name || !target) return;

    try {
      await axios.post("/goals", { name, target: Number(target) });
      setName("");
      setTarget("");
      fetchGoals();
    } catch (err) {
      console.error("Error creating goal", err);
    }
  };

  const deleteGoal = async (id) => {
    try {
      await axios.delete(`/goals/${id}`);
      fetchGoals();
    } catch (err) {
      console.error("Error deleting goal", err);
    }
  };

  return (
    <div className="goal-container">
      <div className="goal-card">
        <h2 className="tool-title">
          <FiTarget aria-hidden="true" /> Goal Tracker
        </h2>

        <input
          placeholder="Goal Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Target Sessions"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        />

        <button onClick={createGoal}>Create Goal</button>

        <div style={{ marginTop: "30px" }}>
          {goals.length === 0 ? (
            <div className="empty-state">
              <img
                src={`${process.env.PUBLIC_URL}/images/empty-goals.webp`}
                alt="No goals yet"
                className="empty-state-img"
              />
              <h4>Set your first study goal</h4>
              <p>Create a session target above to track your progress bar here.</p>
            </div>
          ) : (
            goals.map((goal) => {
              const percentage =
                goal.target > 0
                  ? Math.min((sessionCount / goal.target) * 100, 100)
                  : 0;

              return (
                <div key={goal._id} className="goal-item">
                  <h4>{goal.name}</h4>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>

                  <div className="goal-footer">
                    <p>
                      {sessionCount} / {goal.target} Sessions
                    </p>

                    <button
                      className="delete-link-btn"
                      onClick={() => deleteGoal(goal._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default GoalTracker;