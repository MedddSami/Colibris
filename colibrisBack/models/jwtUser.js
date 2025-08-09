const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const validator = require("validator");

const purchasedPackSchema = new mongoose.Schema({
  packId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Pack",
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "granted"],
    default: "pending",
  },
  purchaseDate: {
    type: Date,
    default: Date.now,
  },
  location: {
    type: String,
    default: "none",
  },
  deliveryOption: {
    type: String,
    enum: ["custom", "collection"],
    required: false,
  },
  deliveryDate: {
    type: Date,
    required: function () {
      return (
        this.deliveryOption === "custom" || this.deliveryOption === "collection"
      );
    },
  },
  usePoints: {
    type: Boolean,
    default: false,
  },
  accessUntil: {
    type: Date,
  },
});

const jwtUserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z\s]+$/.test(v);
      },
      message: (props) =>
        `${props.value} is not a valid name! Names must contain only letters and spaces.`,
    },
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function (v) {
        return validator.isEmail(v);
      },
      message: (props) => `${props.value} is not a valid email!`,
    },
  },
  number: {
    type: [String],
    required: true,
    validate: {
      validator: function (v) {
        return v.every((num) => /^\d{8}$/.test(num));
      },
      message: "Each phone number must be 8 digits",
    },
  },
  password: {
    type: String,
    required: true,
  },
  resetCode: {
    type: String,
  },
  location: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
    enum: ["particulier", "entreprise", "admin"],
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    required: true,
    enum: ["accepted", "pending"],
    default: "accepted",
  },
  verificationToken: {
    type: String,
  },
  profileImage: {
    type: String,
    default: "",
  },
  purchasedPacks: [purchasedPackSchema],
  points: {
    type: Number,
    default: 0,
    min: 0,
  },
  freeCollectes: {
    type: Number,
  },
  CO2Saved: {
    type: Number,
    default: 0,
  },
  badge: {
    type: String,
    enum: ["Colibri Bee", "Colibri Saphir", "Colibri Malachite"],
    default: "Colibri Bee",
  },
  latitude: {
    type: String,
    required: true,
  },
  longitude: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("JWTUser", jwtUserSchema);
