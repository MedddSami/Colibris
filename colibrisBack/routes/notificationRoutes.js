const express = require("express");
const router = express.Router();
const {
  getNotificationsByUser,
  markAsRead,
  createNotification,
  deleteNotification,
} = require("../controllers/notificationController");

// Get notifications for a user
router.get("/:userId", getNotificationsByUser);

// Mark a notification as read
router.patch("/:id/read", markAsRead);

// Create a new notification
router.post("/", createNotification);

// Delete a notification
router.delete("/:id", deleteNotification);

module.exports = router;
