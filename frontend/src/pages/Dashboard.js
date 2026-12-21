import React, { useEffect, useState } from "react";
import axios from "../api";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import "./Dashboard.css";

function Dashboard() {
  const [data, setData] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(true);

  useEffect(() => {
    fetchAnalytics();
    fetchWeeklyInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAuthError = (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get("/focus/analytics");
      const formatted = res.data.map((item) => ({
        date: item._id,
        sessions: item.count,
      }));
      setData(formatted);
    } catch (err) {
      console.error("Error fetching analytics data", err);
      handleAuthError(err);
    }
  };

  const fetchWeeklyInsights = async () => {
    try {
      setLoadingInsights(true);
      const res = await axios.get("/insights/weekly");
      setInsights(res.data);
    } catch (err) {
      console.error("Error fetching weekly insights", err);
      handleAuthError(err);
    } finally {
      setLoadingInsights(false);
    }
  };

  const tooltipStyle = {
    background: "rgba(15, 23, 42, 0.92)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "8px",
  };

  return (
    <div className="dashboard-container">
      <h2>📊 Productivity Dashboard</h2>

      {!loadingInsights && insights && (
        <>
          <div className="insights-summary-grid">
            <div className="insight-stat glass-panel">
              <span className="insight-label">Weekly Focus</span>
              <span className="insight-value">
                {insights.summary.totalFocusMinutes} min
              </span>
              <span className="insight-sub">
                {insights.summary.totalSessions} session(s) across{" "}
                {insights.summary.activeDays}/7 days
              </span>
            </div>

            <div className="insight-stat glass-panel">
              <span className="insight-label">Avg Mood Score</span>
              <span className="insight-value">
                {insights.summary.avgMoodScore !== null
                  ? `${insights.summary.avgMoodScore} / 4`
                  : "—"}
              </span>
              <span className="insight-sub">
                Happy 4 · Calm 3 · Stressed 2 · Sad 1
              </span>
            </div>

            <div className="insight-stat glass-panel">
              <span className="insight-label">Best Focus Day</span>
              <span className="insight-value">
                {insights.summary.bestDay
                  ? insights.summary.bestDay.label
                  : "—"}
              </span>
              <span className="insight-sub">
                {insights.summary.bestDay
                  ? `${insights.summary.bestDay.focusMinutes} focused minutes`
                  : "Complete a session to track"}
              </span>
            </div>
          </div>

          <div className="insight-banner glass-panel">
            <span className="insight-badge">Weekly Insight</span>
            <p>{insights.summary.recommendation}</p>
          </div>

          <div className="insights-charts-grid">
            <div className="chart-card glass-panel">
              <h3>7-Day Focus vs. Mood</h3>
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart
                  data={insights.daily}
                  margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    strokeDasharray="5 5"
                  />
                  <XAxis
                    dataKey="label"
                    stroke="var(--text-secondary)"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="var(--text-secondary)"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 4]}
                    ticks={[1, 2, 3, 4]}
                    stroke="var(--text-secondary)"
                    fontSize={11}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: "white" }}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="focusMinutes"
                    name="Focus (min)"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="avgMoodScore"
                    name="Mood Score"
                    stroke="#ec4899"
                    strokeWidth={3}
                    connectNulls
                    dot={{ r: 4 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card glass-panel">
              <h3>Avg Focus Minutes by Mood</h3>
              {insights.byMood.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={insights.byMood}
                    margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      strokeDasharray="5 5"
                    />
                    <XAxis
                      dataKey="mood"
                      stroke="var(--text-secondary)"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="var(--text-secondary)"
                      fontSize={11}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={{ color: "white" }}
                    />
                    <Bar
                      dataKey="avgFocusMinutes"
                      name="Avg Focus (min)"
                      fill="#8b5cf6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="insight-empty">
                  Log moods alongside focus sessions to see how each mood
                  correlates with your study output.
                </p>
              )}
            </div>
          </div>
        </>
      )}

      <div className="chart-card glass-panel">
        <h3>Daily Focus Sessions</h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="5 5"
            />
            <XAxis
              dataKey="date"
              stroke="var(--text-secondary)"
              fontSize={11}
              tickLine={false}
            />
            <YAxis
              stroke="var(--text-secondary)"
              fontSize={11}
              tickLine={false}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={{ color: "white" }}
            />
            <Line
              type="monotone"
              dataKey="sessions"
              stroke="var(--primary)"
              strokeWidth={3}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default Dashboard;
