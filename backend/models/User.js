const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  preferences: {
    focusReminder: {
      type: Boolean,
      default: false,
    },
    moodReminder: {
      type: Boolean,
      default: false,
    },
  },
});

module.exports = mongoose.model("User", UserSchema);
