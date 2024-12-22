const JWTUser = require("../models/jwtUser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");
const dotenv = require("dotenv");
const validator = require("validator");
const crypto = require("crypto");
const userController = require("./userController");

dotenv.config();

exports.register = async (req, res) => {
  let status = "accepted";
  const { name, email, number, password, location, role } = req.body;

  // Input validation
  if (!name || !email || !number || !password || !location || !role) {
    return res.status(400).json({ msg: "Please enter all fields" });
  }

  if (!/^[a-zA-Z\s]+$/.test(name)) {
    return res
      .status(400)
      .json({ msg: "Name must contain only letters and spaces" });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({ msg: "Invalid email format" });
  }

  if (!/^\d{8}$/.test(number)) {
    return res.status(400).json({ msg: "Number must be 8 digits" });
  }

  if (role !== "particulier" && role !== "entreprise") {
    return res.status(400).json({ msg: "Invalid role" });
  }

  try {
    let user = await JWTUser.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: "Email already exists" });
    }

    // Hash the password before saving to DB
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const verificationToken = crypto.randomBytes(20).toString("hex");
    if (role === "entreprise") {
      status = "pending";
    }
    user = new JWTUser({
      name,
      email,
      number,
      password: hashedPassword,
      location,
      role,
      status,
      verificationToken,
    });
    await user.save();

    if (status !== "pending") {
      const verificationUrl = `${req.protocol}://${req.get(
        "host"
      )}/reg-auth/verify/${verificationToken}`;
      await sendEmail(
        email,
        "Email Verification",
        `Please verify your email by clicking on the link: ${verificationUrl}`
      );
    }
    res.json({
      msg: "Registration successful",
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.verifyEmail = async (req, res) => {
  const { token } = req.params;

  try {
    const user = await JWTUser.findOne({ verificationToken: token });
    if (user.isVerified) {
      return res.redirect(process.env.RegistrationUrl);
    }
    if (!user) {
      return res.status(400).json({ msg: "Invalid token" });
    }
    user.isVerified = true;
    await user.save();

    res.redirect(process.env.RegistrationUrl);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await JWTUser.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Check if email is verified
    if (!user.isVerified && user.role == "particulier") {
      return res
        .status(400)
        .json({ msg: "Please verify your email before logging in" });
    }
    if (user.role === "entreprise" && user.status === "pending") {
      return res.status(400).json({ msg: "Waiting for the admin acceptance" });
    }
    // Compare the entered password with the hashed password
    console.log(user.password);
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Create payload for JWT
    const payload = {
      user: { id: user.id, location: user.location, role: user.role },
    };

    // Generate JWT token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.sendResetCode = async (req, res) => {
  const { email } = req.body;
  try {
    let user = await JWTUser.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "User not found" });
    }
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetCode = resetCode;
    await user.save();

    await sendEmail(
      email,
      "Password Reset Code",
      `Your password reset code is ${resetCode}`
    );
    res.json({ msg: "Reset code sent to email" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.verifyResetCode = async (req, res) => {
  const { email, resetCode, newPassword } = req.body;

  try {
    let user = await JWTUser.findOne({ email });

    if (!user || user.resetCode !== resetCode) {
      return res.status(400).json({ msg: "Invalid reset code or email" });
    }

    // Hash the new password before saving to DB
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetCode = undefined;

    await user.save();

    console.log(`Password for user ${user.email} has been updated.`);

    res.json({ msg: "Password reset successfully" });
  } catch (err) {
    console.error(err.message);

    res.status(500).send("Server error");
  }
};
