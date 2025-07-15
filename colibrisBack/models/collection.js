const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  time: {
    type: [{ type: String, match: /^\d{1,2}h-\d{1,2}h$/ }],
    required: true,
    validate: {
      validator: function (v) {
        return v.length === 2;
      },
      message: "Exactly two time intervals are required",
    },
  },
  maxCollection: { type: Number, required: true },
  prix: {
    type: Number,
    required: true,
    min: [0, "Le prix doit être un nombre positif"],
  },
  booked: { type: Number, default: 0 },
});

module.exports = mongoose.model("Collection", collectionSchema);
