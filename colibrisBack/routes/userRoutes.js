const express = require("express");
const router = express.Router();
const {
  getAvailableCollections,
  bookCollection,
  updateUserInfo,
  changePassword,
  getHistory,
  respondToSuggestedCollection,
  cancelReservation,
} = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/available-collections", authMiddleware, getAvailableCollections);
router.post("/book-collection/:id", authMiddleware, bookCollection);
router.post(
  "/respond-to-suggested-collection/:id",
  authMiddleware,
  respondToSuggestedCollection
);
router.patch("/cancel-reservation/:id", authMiddleware, cancelReservation);
router.put("/update/:userId", updateUserInfo);
router.get("/history", authMiddleware, getHistory);
router.put("/change-password/:userId", changePassword);

module.exports = router;
