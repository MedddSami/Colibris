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
  lat: { type: String },
  lng: { type: String },
  tempPhone: { type: String, default: null },
  collectionType: {
    type: String,
    enum: ["Plastique", "Papier", "Verre", "Canettes", "Mixte", "Autre"],
    default: null,
  },
  collectionTypeOther: {
    type: String,
    default: null,
  },
  estimatedVolume: {
    type: String,
    enum: ["Un sac (20-30L)", "Carton (30-50L)", "Plusieurs sacs", "Autre"],
    default: null,
  },
  estimatedVolumeOther: {
    type: String,
    default: null,
  },
  selectedTime: {
    type: String,
    default: null,
    validate: {
      validator: function (v) {
        return !v || /^\d{1,2}h-\d{1,2}h$/.test(v); // Validates format like "8h-10h"
      },
      message: (props) =>
        `${props.value} is not a valid time interval format (e.g., '8h-10h')`,
    },
  },
});

module.exports = mongoose.model("Reservation", reservationSchema);
