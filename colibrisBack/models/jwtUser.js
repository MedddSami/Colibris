/*const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const validator = require("validator");

const jwtUserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z\s]+$/.test(v); // Ensure the name contains only letters and spaces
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
        return validator.isEmail(v); // Validate email format
      },
      message: (props) => `${props.value} is not a valid email!`,
    },
  },
  number: {
    type: [String],
    required: true,
    validate: {
      validator: function (v) {
        return v.every((num) => /^\d{8}$/.test(num)); // Ensure each number is 8 digits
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
    type: [String],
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
    type: String, // Store the URL/path of the profile image
    default: "", // Optional: default to empty string if no image is provided
  },
  location2: {
    type: String,
    default: "none",
  },
});

module.exports = mongoose.model("JWTUser", jwtUserSchema);*/
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const validator = require("validator");

const jwtUserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z\s]+$/.test(v); // Ensure the name contains only letters and spaces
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
        return validator.isEmail(v); // Validate email format
      },
      message: (props) => `${props.value} is not a valid email!`,
    },
  },
  number: {
    type: [String],
    required: true,
    validate: {
      validator: function (v) {
        return v.every((num) => /^\d{8}$/.test(num)); // Ensure each number is 8 digits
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
    type: [String],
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
    type: String, // Store the URL/path of the profile image
    default: "", // Optional: default to empty string if no image is provided
  },
  location2: {
    type: String,
    default: "none",
  },
  purchasedPacks: [
    {
      packId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Pack",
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
      accessUntil: { type: Date },
    },
  ],
  points: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model("JWTUser", jwtUserSchema);
