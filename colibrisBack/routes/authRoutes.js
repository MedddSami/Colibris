const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/authMiddleware");

router.post("/signup", authController.register);
router.get("/verify/:token", authController.verifyEmail);
router.post("/login", authController.login);
router.post("/send-reset-code", authController.sendResetCode);
router.post("/verify-reset-code", authController.verifyResetCode);
router.get("/profile", auth, authController.getUserProfile);
router.put("/profile", auth, authController.updateProfile);
router.put("/update-password", auth, authController.changePassword);

module.exports = router;
