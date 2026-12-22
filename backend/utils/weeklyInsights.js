const MOOD_SCORES = {
  Happy: 4,
  Calm: 3,
  Stressed: 2,
  Sad: 1,
};

// Shift a timestamp into the caller's local wall-clock time using JS getTimezoneOffset()
// (e.g. IST UTC+5:30 has getTimezoneOffset() === -330, so shifting by -offset adds +5.5h)
const toLocalDate = (date, tzOffsetMinutes = 0) => {
  const safeOffset = Number.isFinite(Number(tzOffsetMinutes))
    ? Math.max(-840, Math.min(840, Number(tzOffsetMinutes)))
    : 0;
  return new Date(new Date(date).getTime() - safeOffset * 60 * 1000);
};

const toDateKey = (date, tzOffsetMinutes = 0) => {
  const d = toLocalDate(date, tzOffsetMinutes);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getTimeBucket = (date, tzOffsetMinutes = 0) => {
  const hour = toLocalDate(date, tzOffsetMinutes).getUTCHours();
  if (hour >= 5 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 17) return "Afternoon";
  if (hour >= 17 && hour < 21) return "Evening";
  return "Night";
};

const SMART_MIN_SESSIONS = 8;

const computeSmartInsights = (sessions = [], tzOffsetMinutes = 0) => {
  const workSessions = sessions.filter((s) => !s.type || s.type === "work");
  if (workSessions.length < SMART_MIN_SESSIONS) {
    return {
      unlocked: false,
      totalAnalyzed: workSessions.length,
      minRequired: SMART_MIN_SESSIONS,
      bestTimeOfDay: null,
      bestSessionLength: null,
      timeBuckets: [],
      suggestion: `Complete ${SMART_MIN_SESSIONS - workSessions.length} more focus session(s) to unlock personalized study window and length suggestions (${workSessions.length}/${SMART_MIN_SESSIONS} logged).`,
    };
  }

  const timeMap = new Map();
  const lengthMap = new Map();

  for (const s of workSessions) {
    const duration = Number(s.duration) || 25;
    const bucket = getTimeBucket(s.completedAt || s.date || Date.now(), tzOffsetMinutes);

    const prevTime = timeMap.get(bucket) || { window: bucket, sessions: 0, totalMinutes: 0 };
    prevTime.sessions += 1;
    prevTime.totalMinutes += duration;
    timeMap.set(bucket, prevTime);

    const prevLen = lengthMap.get(duration) || { minutes: duration, sessions: 0, totalMinutes: 0 };
    prevLen.sessions += 1;
    prevLen.totalMinutes += duration;
    lengthMap.set(duration, prevLen);
  }

  const timeBuckets = Array.from(timeMap.values()).sort(
    (a, b) => b.totalMinutes - a.totalMinutes
  );
  const lengthBuckets = Array.from(lengthMap.values()).sort(
    (a, b) => b.totalMinutes - a.totalMinutes || b.sessions - a.sessions
  );

  const bestTimeOfDay = timeBuckets[0] || null;
  const bestSessionLength = lengthBuckets[0] || null;

  return {
    unlocked: true,
    totalAnalyzed: workSessions.length,
    minRequired: SMART_MIN_SESSIONS,
    bestTimeOfDay,
    bestSessionLength,
    timeBuckets,
    suggestion: `Based on ${workSessions.length} sessions, you tend to focus most in the ${bestTimeOfDay.window} with ${bestSessionLength.minutes}-minute sessions (${bestTimeOfDay.totalMinutes} total min logged).`,
  };
};

const buildFocusHeatmap = (
  sessions = [],
  weeks = 12,
  now = new Date(),
  tzOffsetMinutes = 0
) => {
  const totalDays = weeks * 7;
  const dayMap = new Map();
  const days = [];
  const localNow = toLocalDate(now, tzOffsetMinutes);

  for (let i = totalDays - 1; i >= 0; i -= 1) {
    const d = new Date(localNow);
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - i);
    const key = toDateKey(d, 0);
    const entry = { date: key, minutes: 0, sessions: 0, level: 0 };
    days.push(entry);
    dayMap.set(key, entry);
  }

  for (const s of sessions) {
    if (s.type && s.type !== "work") continue;
    const key = toDateKey(s.completedAt || s.date, tzOffsetMinutes);
    const bucket = dayMap.get(key);
    if (!bucket) continue;
    bucket.minutes += Number(s.duration) || 25;
    bucket.sessions += 1;
  }

  let totalMinutes = 0;
  let activeDays = 0;
  for (const entry of days) {
    totalMinutes += entry.minutes;
    if (entry.minutes > 0) activeDays += 1;
    if (entry.minutes >= 100) entry.level = 4;
    else if (entry.minutes >= 60) entry.level = 3;
    else if (entry.minutes >= 30) entry.level = 2;
    else if (entry.minutes > 0) entry.level = 1;
  }

  return { weeks, totalDays, totalMinutes, activeDays, days };
};

const buildWeeklyInsights = (
  sessions = [],
  moods = [],
  now = new Date(),
  tzOffsetMinutes = 0
) => {
  const days = [];
  const dayMap = new Map();
  const localNow = toLocalDate(now, tzOffsetMinutes);

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(localNow);
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - i);
    const key = toDateKey(d, 0);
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
    const key = toDateKey(session.completedAt || session.date, tzOffsetMinutes);
    const bucket = dayMap.get(key);
    if (!bucket) continue;
    const duration = Number(session.duration) || 25;
    bucket.focusMinutes += duration;
    bucket.sessions += 1;
  }

  for (const entry of moods) {
    const key = toDateKey(entry.date, tzOffsetMinutes);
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
    "Log a few more days to unlock mood-to-focus insights.";

  if (activeDays >= 3 && topMoodForFocus && totalFocusMinutes > 0) {
    recommendation = `Based on ${activeDays} active day(s), you tend to focus around ${topMoodForFocus.avgFocusMinutes} min/day on ${topMoodForFocus.mood} days — ${
      topMoodForFocus.mood === "Stressed" || topMoodForFocus.mood === "Sad"
        ? "try pairing tougher days with the 4-7-8 breathing guide and shorter 15-min sprints."
        : "consider leaning into the routines that help you reach this state."
    }`;
  } else if (activeDays > 0 && activeDays < 3) {
    recommendation = `You have ${activeDays} active day(s) logged so far — log a few more days to unlock personalized mood-to-focus insights.`;
  } else if (allMoodScores.length > 0) {
    recommendation =
      "You tracked your mood this week — log a few focus sessions across 3+ days to unlock insights.";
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
    smartInsights: computeSmartInsights(sessions, tzOffsetMinutes),
    daily: days,
    byMood,
  };
};

module.exports = {
  MOOD_SCORES,
  SMART_MIN_SESSIONS,
  computeSmartInsights,
  buildFocusHeatmap,
  buildWeeklyInsights,
};
