const express = require("express");
const multer = require("multer");
const router = express.Router();
const {
  getAvailableCollections,
  bookCollection,
  updateUserInfo,
  changePassword,
  getHistory,
  respondToSuggestedCollection,
  cancelReservation,
  getUser,
  getActions,
  donateToAction,
  reportReservation,
  getNextBookedCollection,
} = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}.${file.mimetype.split("/")[1]}`),
});
const upload = multer({ storage });

router.get("/available-collections", authMiddleware, getAvailableCollections);
router.post("/book-collection/:id", authMiddleware, bookCollection);
router.post(
  "/respond-to-suggested-collection/:id",
  authMiddleware,
  respondToSuggestedCollection
);
router.get("/user", authMiddleware, getUser);
router.patch("/cancel-reservation/:id", authMiddleware, cancelReservation);
router.put(
  "/update/:userId",
  authMiddleware,
  upload.single("profileImage"),
  updateUserInfo
);
router.get("/history", authMiddleware, getHistory);
router.put("/change-password/:userId", changePassword);
router.get("/user/actions", getActions);
router.post("/user/actions/:id/donate", authMiddleware, donateToAction);
router.post(
  "/report-reservation/:id/:suggestedCollectionId",
  authMiddleware,
  reportReservation
);
router.get("/next-booked-collection", authMiddleware, getNextBookedCollection);

module.exports = router;
