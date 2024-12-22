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

module.exports = router;
