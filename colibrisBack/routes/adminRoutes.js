const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");

// Route to get all users
router.get("/users", authMiddleware, adminController.getUsersByRole);

// Route to set collection dates
router.post(
  "/set-collection-dates",
  authMiddleware,
  adminController.setCollectionDates
);

// Route to get users by reservation date
router.get(
  "/users-by-date",
  authMiddleware,
  adminController.getUsersByReservationDate
);

// Route to update a user request
router.patch(
  "/update-user-reservation",
  authMiddleware,
  adminController.updateUserRequests
);

// Route to refuse of accept an entreprise request
router.patch(
  "/accept-or-refuse",
  authMiddleware,
  adminController.acceptOrRefuseEntreprise
);

router.get(
  "/available-collections",
  authMiddleware,
  adminController.getAllAvailableCollections
);
module.exports = router;
