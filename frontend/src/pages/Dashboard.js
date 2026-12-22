import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiSun, FiClock, FiArrowRight } from "react-icons/fi";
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
  const [heatmap, setHeatmap] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(true);

  useEffect(() => {
    fetchAnalytics();
    fetchWeeklyInsights();
    fetchHeatmap();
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
      const tzOffset = new Date().getTimezoneOffset();
      const res = await axios.get(`/insights/weekly?tzOffset=${tzOffset}`);
      setInsights(res.data);
    } catch (err) {
      console.error("Error fetching weekly insights", err);
      handleAuthError(err);
    } finally {
      setLoadingInsights(false);
    }
  };

  const fetchHeatmap = async () => {
    try {
      const tzOffset = new Date().getTimezoneOffset();
      const res = await axios.get(`/insights/heatmap?weeks=12&tzOffset=${tzOffset}`);
      setHeatmap(res.data);
    } catch (err) {
      console.error("Error fetching focus heatmap", err);
    }
  };

  const tooltipStyle = {
    background: "#ffffff",
    border: "1px solid rgba(60, 90, 70, 0.16)",
    borderRadius: "12px",
    boxShadow: "0 8px 24px rgba(36, 54, 44, 0.1)",
    color: "#24362c",
  };

  const smart = insights?.smartInsights;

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
                  : "-"}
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
                  : "-"}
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

          {smart && (
            <div className="smart-insights-card glass-panel">
              <div className="smart-insights-head">
                <div>
                  <span className="smart-pill">Smart Study Recommendations</span>
                  <h3>Personal focus pattern</h3>
                  <p className="smart-sub">{smart.suggestion}</p>
                </div>
                {smart.unlocked && smart.bestSessionLength && (
                  <Link
                    to={`/focus?minutes=${smart.bestSessionLength.minutes}`}
                    className="btn btn-primary"
                  >
                    Use {smart.bestSessionLength.minutes} min on Timer{" "}
                    <FiArrowRight aria-hidden="true" />
                  </Link>
                )}
              </div>

              {smart.unlocked && (
                <div className="smart-metrics-row">
                  <div className="smart-metric">
                    <span className="smart-metric-icon" aria-hidden="true">
                      <FiSun />
                    </span>
                    <div>
                      <span className="smart-metric-label">Best time of day</span>
                      <strong>{smart.bestTimeOfDay.window}</strong>
                    </div>
                  </div>
                  <div className="smart-metric">
                    <span className="smart-metric-icon" aria-hidden="true">
                      <FiClock />
                    </span>
                    <div>
                      <span className="smart-metric-label">Best session length</span>
                      <strong>{smart.bestSessionLength.minutes} minutes</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="insights-charts-grid">
            <div className="chart-card glass-panel">
              <h3>7-Day Focus vs. Mood</h3>
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart
                  data={insights.daily}
                  margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(60, 90, 70, 0.1)"
                    strokeDasharray="4 4"
                  />
                  <XAxis
                    dataKey="label"
                    stroke="#6b8074"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#6b8074"
                    fontSize={11}
                    tickLine={false}
                    allowDecimals={false}
                    domain={[0, "dataMax + 20"]}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 4]}
                    ticks={[1, 2, 3, 4]}
                    stroke="#6b8074"
                    fontSize={11}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: "#24362c", fontWeight: 600 }}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="focusMinutes"
                    name="Focus (min)"
                    fill="#5b8a6e"
                    radius={[8, 8, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="avgMoodScore"
                    name="Mood Score"
                    stroke="#e08d63"
                    strokeWidth={3}
                    connectNulls
                    dot={{ r: 4, fill: "#e08d63" }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card glass-panel">
              <h3>Avg Focus Minutes by Mood</h3>
              {insights.summary.activeDays >= 3 && insights.byMood.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={insights.byMood}
                    margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(60, 90, 70, 0.1)"
                      strokeDasharray="4 4"
                    />
                    <XAxis
                      dataKey="mood"
                      stroke="#6b8074"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#6b8074"
                      fontSize={11}
                      tickLine={false}
                      allowDecimals={false}
                      domain={[0, "dataMax + 20"]}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={{ color: "#24362c", fontWeight: 600 }}
                    />
                    <Bar
                      dataKey="avgFocusMinutes"
                      name="Avg Focus (min)"
                      fill="#3f6b53"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="insight-empty">
                  Log a few more days of moods and focus sessions (3+ active days)
                  to unlock your mood-to-focus correlation chart.
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {heatmap && (
        <div className="chart-card heatmap-card glass-panel">
          <div className="heatmap-header">
            <div>
              <h3>12-Week Focus Heatmap</h3>
              <p className="heatmap-sub">
                {heatmap.totalMinutes} focused minutes across{" "}
                {heatmap.activeDays} active day(s)
              </p>
            </div>
            <div className="heatmap-legend" aria-hidden="true">
              <span>Less</span>
              <span className="hm-cell level-0" />
              <span className="hm-cell level-1" />
              <span className="hm-cell level-2" />
              <span className="hm-cell level-3" />
              <span className="hm-cell level-4" />
              <span>More</span>
            </div>
          </div>

          <div className="heatmap-scroll">
            <div className="heatmap-grid" role="img" aria-label="12-week focus heatmap">
              {heatmap.days.map((day) => (
                <div
                  key={day.date}
                  className={`hm-cell level-${day.level}`}
                  title={`${day.date}: ${day.minutes} min (${day.sessions} session${day.sessions === 1 ? "" : "s"})`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="chart-card glass-panel">
        <h3>Daily Focus Sessions</h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              stroke="rgba(60, 90, 70, 0.1)"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="date"
              stroke="#6b8074"
              fontSize={11}
              tickLine={false}
            />
            <YAxis
              stroke="#6b8074"
              fontSize={11}
              tickLine={false}
              allowDecimals={false}
              domain={[0, "dataMax + 1"]}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={{ color: "#24362c", fontWeight: 600 }}
            />
            <Line
              type="monotone"
              dataKey="sessions"
              stroke="#5b8a6e"
              strokeWidth={3}
              activeDot={{ r: 6, fill: "#3f6b53" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="wellness-disclaimer">
        MindBloom is a student productivity and wellness tool, not medical advice.
      </p>
    </div>
  );
}

export default Dashboard;
