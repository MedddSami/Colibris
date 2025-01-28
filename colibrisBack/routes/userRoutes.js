const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

router.get(
  "/available-collections",
  //authMiddleware,
  userController.getAvailableCollections
);
router.post(
  "/book-collection",
  //authMiddleware,
  userController.bookCollection
);

router.put("/update/:userId", userController.updateUserInfo);

// Route pour changer le mot de passe
router.put("/change-password/:userId", userController.changePassword);

module.exports = router;
