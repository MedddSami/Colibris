// jwtUser.js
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
    type: String,
    required: true,
    unique: true,
    match: [/^\d{8}$/, "Number must be 8 digits"], // Ensure the number is exactly 8 digits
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
});

module.exports = mongoose.model("JWTUser", jwtUserSchema);
