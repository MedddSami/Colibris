const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

router.get(
  "/available-collections",
  authMiddleware,
  userController.getAvailableCollections
);
router.post("/book-collection", authMiddleware, userController.bookCollection);
router.post(
  "/send-reminder-email",
  authMiddleware,
  userController.sendReminderEmail
);

module.exports = router;
