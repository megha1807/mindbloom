const MOOD_SCORES = {
  Happy: 4,
  Calm: 3,
  Stressed: 2,
  Sad: 1,
};

const toDateKey = (date) => {
  const d = new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const buildWeeklyInsights = (sessions = [], moods = [], now = new Date()) => {
  const days = [];
  const dayMap = new Map();

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - i);
    const key = toDateKey(d);
    const entry = {
      date: key,
      label: d.toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC",
      }),
      focusMinutes: 0,
      sessions: 0,
      moodScores: [],
      moodLabels: [],
      avgMoodScore: null,
      dominantMood: null,
    };
    days.push(entry);
    dayMap.set(key, entry);
  }

  for (const session of sessions) {
    if (session.type && session.type !== "work") continue;
    const key = toDateKey(session.completedAt || session.date);
    const bucket = dayMap.get(key);
    if (!bucket) continue;
    const duration = Number(session.duration) || 25;
    bucket.focusMinutes += duration;
    bucket.sessions += 1;
  }

  for (const entry of moods) {
    const key = toDateKey(entry.date);
    const bucket = dayMap.get(key);
    if (!bucket) continue;
    const score = MOOD_SCORES[entry.mood];
    if (score !== undefined) {
      bucket.moodScores.push(score);
      bucket.moodLabels.push(entry.mood);
    }
  }

  const moodTotals = new Map();
  let totalFocusMinutes = 0;
  let totalSessions = 0;
  let activeDays = 0;
  let bestDay = null;
  let allMoodScores = [];

  for (const bucket of days) {
    totalFocusMinutes += bucket.focusMinutes;
    totalSessions += bucket.sessions;
    if (bucket.focusMinutes > 0) activeDays += 1;

    if (!bestDay || bucket.focusMinutes > bestDay.focusMinutes) {
      if (bucket.focusMinutes > 0) {
        bestDay = { date: bucket.date, label: bucket.label, focusMinutes: bucket.focusMinutes };
      }
    }

    if (bucket.moodScores.length > 0) {
      const sum = bucket.moodScores.reduce((acc, v) => acc + v, 0);
      bucket.avgMoodScore = Number((sum / bucket.moodScores.length).toFixed(2));
      allMoodScores = allMoodScores.concat(bucket.moodScores);

      const counts = {};
      for (const m of bucket.moodLabels) {
        counts[m] = (counts[m] || 0) + 1;
      }
      bucket.dominantMood = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

      // Correlate focus minutes on this day with its dominant mood
      const prev = moodTotals.get(bucket.dominantMood) || {
        mood: bucket.dominantMood,
        days: 0,
        totalMinutes: 0,
      };
      prev.days += 1;
      prev.totalMinutes += bucket.focusMinutes;
      moodTotals.set(bucket.dominantMood, prev);
    }

    delete bucket.moodScores;
    delete bucket.moodLabels;
  }

  const byMood = Array.from(moodTotals.values())
    .map((item) => ({
      mood: item.mood,
      days: item.days,
      avgFocusMinutes: Math.round(item.totalMinutes / item.days),
    }))
    .sort((a, b) => b.avgFocusMinutes - a.avgFocusMinutes);

  const avgMoodScore =
    allMoodScores.length > 0
      ? Number(
          (
            allMoodScores.reduce((acc, v) => acc + v, 0) / allMoodScores.length
          ).toFixed(2)
        )
      : null;

  let topMoodForFocus = byMood[0] || null;
  let recommendation =
    "Log both focus sessions and daily moods to unlock mood-to-focus insights.";

  if (topMoodForFocus && totalFocusMinutes > 0) {
    recommendation = `You focused an average of ${topMoodForFocus.avgFocusMinutes} min/day when feeling ${topMoodForFocus.mood} — ${
      topMoodForFocus.mood === "Stressed" || topMoodForFocus.mood === "Sad"
        ? "try pairing tough days with the 4-7-8 breathing guide and shorter 15-min sprints."
        : "protect the routines that help you reach this state before deep work."
    }`;
  } else if (totalFocusMinutes > 0) {
    recommendation = `You logged ${totalFocusMinutes} focus minutes this week across ${activeDays} day(s). Add mood check-ins to see how mood impacts output.`;
  } else if (allMoodScores.length > 0) {
    recommendation =
      "You tracked your mood this week — run a Pomodoro session to start seeing focus-vs-mood correlations.";
  }

  return {
    rangeDays: 7,
    summary: {
      totalFocusMinutes,
      totalSessions,
      activeDays,
      avgMoodScore,
      bestDay,
      topMoodForFocus,
      recommendation,
    },
    daily: days,
    byMood,
  };
};

module.exports = {
  MOOD_SCORES,
  buildWeeklyInsights,
};
