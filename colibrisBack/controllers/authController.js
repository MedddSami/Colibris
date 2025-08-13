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
  const {
    name,
    email,
    number1,
    number2,
    password,
    location,
    latitude,
    longitude,
    role,
  } = req.body;
  const profileImage = req.file ? `/uploads/${req.file.filename}` : "";

  // Log incoming data for debugging
  console.log("Request body:", req.body);
  console.log("Uploaded file:", req.file);

  // Input validation
  if (
    !name ||
    !email ||
    !number1 ||
    !password ||
    !location ||
    !latitude ||
    !longitude ||
    !role
  ) {
    return res.status(400).json({
      msg: "Please enter all required fields: name, email, number1, password, location, latitude, longitude, role",
    });
  }

  // Trim inputs to avoid whitespace issues
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedNumber1 = number1.trim();
  const trimmedNumber2 = number2 ? number2.trim() : "";
  const trimmedLocation = location.trim();
  const trimmedLatitude = latitude.trim();
  const trimmedLongitude = longitude.trim();

  if (!/^[a-zA-Z\s]+$/.test(trimmedName)) {
    return res
      .status(400)
      .json({ msg: "Name must contain only letters and spaces" });
  }

  if (!validator.isEmail(trimmedEmail)) {
    return res.status(400).json({ msg: "Invalid email format" });
  }

  if (
    !/^\d{8}$/.test(trimmedNumber1) ||
    (trimmedNumber2 && !/^\d{8}$/.test(trimmedNumber2))
  ) {
    return res
      .status(400)
      .json({ msg: "Each phone number must be exactly 8 digits" });
  }

  if (role !== "particulier" && role !== "entreprise") {
    return res
      .status(400)
      .json({ msg: "Invalid role: must be 'particulier' or 'entreprise'" });
  }

  // Validate latitude and longitude
  if (
    isNaN(parseFloat(trimmedLatitude)) ||
    isNaN(parseFloat(trimmedLongitude))
  ) {
    return res
      .status(400)
      .json({ msg: "Invalid latitude or longitude format" });
  }

  try {
    // Check for existing email
    let emailUser = await JWTUser.findOne({ email: trimmedEmail });
    if (emailUser) {
      return res
        .status(400)
        .json({ msg: `Email '${trimmedEmail}' already exists` });
    }

    // Check for existing phone numbers
    const numbers = [trimmedNumber1];
    if (trimmedNumber2 && trimmedNumber2 !== trimmedNumber1)
      numbers.push(trimmedNumber2);
    let numberUser = await JWTUser.findOne({ number: { $in: numbers } });
    if (numberUser) {
      return res.status(400).json({
        msg: `Phone number '${numberUser.number.find((n) =>
          numbers.includes(n)
        )}' already exists`,
      });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate verification token
    const verificationToken = crypto.randomBytes(20).toString("hex");
    if (role === "entreprise") {
      status = "pending";
    }

    // Create new user
    const user = new JWTUser({
      name: trimmedName,
      email: trimmedEmail,
      number: numbers,
      password: hashedPassword,
      location: trimmedLocation,
      latitude: trimmedLatitude, // Save latitude
      longitude: trimmedLongitude, // Save longitude
      role,
      status,
      verificationToken,
      profileImage,
    });

    // Save user to database
    await user.save();

    // Send verification email if not pending
    if (status !== "pending") {
      const verificationUrl = `${req.protocol}://${req.get(
        "host"
      )}/reg-auth/verify/${verificationToken}`;
      await sendEmail(
        trimmedEmail,
        "Vérification de votre compte",
        `Veuiller vérifier votre compte : ${verificationUrl}`
      );
    }

    res.json({ msg: "Registration successful" });
  } catch (err) {
    console.error("Registration error:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

// Other controller functions remain unchanged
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
    let user;

    if (validator.isEmail(email)) {
      user = await JWTUser.findOne({ email });
    } else if (/^\d{8}$/.test(email)) {
      user = await JWTUser.findOne({ number: email });
    } else {
      return res
        .status(400)
        .json({ msg: "Invalid email or phone number format" });
    }

    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    if (!user.isVerified && user.role === "particulier") {
      return res
        .status(400)
        .json({ msg: "Please verify your email before logging in" });
    }

    if (user.role === "entreprise" && user.status === "pending") {
      return res.status(400).json({ msg: "Waiting for the admin acceptance" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const payload = {
      user: { id: user.id, location: user.location, role: user.role },
    };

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
      "Code de réinitialisation de mot de passe",
      `Votre code de réinitialisation est ${resetCode}`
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

exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await JWTUser.findById(userId).select("-password -resetCode");

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, number, location } = req.body;

    if (name && !/^[a-zA-Z\s]+$/.test(name)) {
      return res
        .status(400)
        .json({ msg: "Name must contain only letters and spaces" });
    }

    if (number && !/^\d{8}$/.test(number)) {
      return res.status(400).json({ msg: "Number must be 8 digits" });
    }

    const updatedUser = await JWTUser.findByIdAndUpdate(
      userId,
      { $set: { name, number, location } },
      { new: true, runValidators: true, select: "-password -resetCode" }
    );

    if (!updatedUser) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json({ msg: "Profile updated successfully", user: updatedUser });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.changePassword = async (req, res) => {
  const { actualPassword, newPassword, confirmNewPassword } = req.body;
  const userId = req.user.id;

  try {
    const user = await JWTUser.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const isMatch = await bcrypt.compare(actualPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Incorrect actual password" });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ msg: "New passwords do not match" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ msg: "Password updated successfully" });
  } catch (err) {
    console.error("Error changing password:", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

const fetch = require("node-fetch");

exports.reverseGeocode = async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ msg: "Latitude and longitude are required" });
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
      {
        headers: {
          "User-Agent": "YourAppName/1.0 (your.email@example.com)",
        },
      }
    );

    if (!response.ok) {
      return res
        .status(response.status)
        .json({ msg: "Error fetching location" });
    }

    const data = await response.json();
    const location = data.display_name || `${lat}, ${lng}`;
    res.json({ location });
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    res.status(500).json({ msg: "Server error during reverse geocoding" });
  }
};
