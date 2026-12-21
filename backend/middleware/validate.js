const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_MOODS = ["Happy", "Calm", "Stressed", "Sad"];
const ALLOWED_FOCUS_TYPES = ["work", "break"];

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    return res.status(400).json({ message: "Name must be at least 2 characters" });
  }
  if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ message: "A valid email address is required" });
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters" });
  }

  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};

  if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ message: "A valid email address is required" });
  }
  if (!password || typeof password !== "string") {
    return res.status(400).json({ message: "Password is required" });
  }

  req.body.email = email.trim().toLowerCase();
  next();
};

const validateMood = (req, res, next) => {
  const { mood, note } = req.body || {};

  if (!mood || !ALLOWED_MOODS.includes(mood)) {
    return res.status(400).json({
      message: `Mood must be one of: ${ALLOWED_MOODS.join(", ")}`,
    });
  }
  if (note !== undefined && typeof note !== "string") {
    return res.status(400).json({ message: "Note must be a string" });
  }
  if (typeof note === "string" && note.length > 500) {
    return res.status(400).json({ message: "Note must be 500 characters or fewer" });
  }

  next();
};

const validateFocusSession = (req, res, next) => {
  const { type, duration } = req.body || {};

  if (!type || !ALLOWED_FOCUS_TYPES.includes(type)) {
    return res.status(400).json({
      message: `Session type must be one of: ${ALLOWED_FOCUS_TYPES.join(", ")}`,
    });
  }
  const numDuration = Number(duration);
  if (!Number.isFinite(numDuration) || numDuration <= 0 || numDuration > 240) {
    return res
      .status(400)
      .json({ message: "Duration must be a number between 1 and 240 minutes" });
  }

  req.body.duration = numDuration;
  next();
};

const validateGoal = (req, res, next) => {
  const { name, target } = req.body || {};

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return res.status(400).json({ message: "Goal name is required" });
  }
  const numTarget = Number(target);
  if (!Number.isFinite(numTarget) || numTarget <= 0 || numTarget > 1000) {
    return res
      .status(400)
      .json({ message: "Target must be a number between 1 and 1000" });
  }

  req.body.name = name.trim();
  req.body.target = numTarget;
  next();
};

const validateStudyTask = (req, res, next) => {
  const { title, subject } = req.body || {};

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return res.status(400).json({ message: "Task title is required" });
  }
  if (title.trim().length > 150) {
    return res
      .status(400)
      .json({ message: "Task title must be 150 characters or fewer" });
  }
  if (subject !== undefined && typeof subject !== "string") {
    return res.status(400).json({ message: "Subject must be a string" });
  }

  req.body.title = title.trim();
  req.body.subject = subject ? subject.trim().slice(0, 60) : "General";
  next();
};

module.exports = {
  ALLOWED_MOODS,
  ALLOWED_FOCUS_TYPES,
  validateRegister,
  validateLogin,
  validateMood,
  validateFocusSession,
  validateGoal,
  validateStudyTask,
};
