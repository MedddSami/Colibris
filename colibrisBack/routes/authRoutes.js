const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

router.post("/signup", upload.single("profileImage"), authController.register);
router.get("/verify/:token", authController.verifyEmail);
router.post("/login", authController.login);
router.post("/send-reset-code", authController.sendResetCode);
router.post("/verify-reset-code", authController.verifyResetCode);
router.get("/profile", auth, authController.getUserProfile);
router.put("/profile", auth, authController.updateProfile);
router.put("/update-password", auth, authController.changePassword);
router.get("/reverse-geocode", authController.reverseGeocode);

module.exports = router;
