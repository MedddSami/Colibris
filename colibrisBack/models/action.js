const mongoose = require("mongoose");

const actionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  targetPoints: {
    type: Number,
    required: true,
    min: 1,
  },
  currentPoints: {
    type: Number,
    default: 0,
  },
  deadline: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "completed", "expired"],
    default: "active",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  donations: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "JWTUser",
      },
      points: {
        type: Number,
        required: true,
        min: 1,
      },
      donatedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
});

module.exports = mongoose.model("Action", actionSchema);
