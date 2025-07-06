const mongoose = require("mongoose");

const packSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  points: {
    type: Number,
    required: true,
    min: 0,
  },
  photo: {
    type: String,
    default: "",
  },
  isDisplayed: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  period: { type: Number, required: true, default: 2 },
  collecteNumber: {
    type: Number,
    required: true,
    default: 1,
  },
});

module.exports = mongoose.model("Pack", packSchema);
