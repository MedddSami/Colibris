const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JWTUser",
    required: true,
  },
  collection: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Collection",
    required: true,
  },
  reservationDate: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled", "reported"],
    default: "pending",
  },
  suggestedCollection: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Collection",
    default: null,
  },
  isPaid: {
    type: Boolean,
    default: false,
  },
  tempLocation: {
    type: String,
    default: null,
  },
  usedFreeCollecte: {
    type: Boolean,
    default: false,
  },
  lat: { type: Number },
  lng: { type: Number },
  tempPhone: { type: String, default: null },
});

module.exports = mongoose.model("Reservation", reservationSchema);
