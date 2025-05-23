const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema({
  location: { type: String, required: true },
  title: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  maxCollection: { type: Number, required: true },
  booked: { type: Boolean, default: false },
});

module.exports = mongoose.model("Collection", collectionSchema);
