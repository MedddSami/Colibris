const mongoose = require("mongoose");

const badgeCriteriaSchema = new mongoose.Schema({
  colibriBeeMax: {
    type: Number,
    default: 499,
    min: 0,
  },
  colibriSaphirMin: {
    type: Number,
    default: 500,
    min: 0,
  },
  colibriSaphirMax: {
    type: Number,
    default: 1499,
    min: 0,
  },
  colibriMalachiteMin: {
    type: Number,
    default: 1500,
    min: 0,
  },
});

module.exports = mongoose.model("BadgeCriteria", badgeCriteriaSchema);
