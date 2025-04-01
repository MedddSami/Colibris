const express = require("express");
const router = express.Router();
const {
  getAvailableCollections,
  bookCollection,
  updateUserInfo,
  changePassword,
} = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/available-collections", authMiddleware, getAvailableCollections);
router.post("/book-collection", authMiddleware, bookCollection);

router.put("/update/:userId", updateUserInfo);

// Route pour changer le mot de passe
router.put("/change-password/:userId", changePassword);

module.exports = router;
