const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JWTUser", // Assuming "JWTUser" is the model for user
    required: true,
  },
  collection: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Collection", // Assuming "Collection" is the model for collections
    required: true,
  },
  reservationDate: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled"],
    default: "pending",
  },
});

module.exports = mongoose.model("Reservation", reservationSchema);
