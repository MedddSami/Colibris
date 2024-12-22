const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema({
  location: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  maxCollections: { type: Number, required: true },
});

module.exports = mongoose.model("Collection", collectionSchema);
