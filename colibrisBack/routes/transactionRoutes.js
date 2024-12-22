const express = require("express");
const router = express.Router();
const transactionController = require("../controllers/transactionController");
const authMiddleware = require("../middleware/authMiddleware");

// Route for checkout
router.post("/checkout", authMiddleware, transactionController.checkout);

// Route to get all transactions for a user
router.get(
  "/",
  authMiddleware,
  transactionController.getAllTransactionsForUser
);

// Route to get a transaction by ID
router.get("/:id", authMiddleware, transactionController.getTransactionById);

// Route to get all transactions for all users
router.get("/", authMiddleware, transactionController.getAllTransactions);

module.exports = router;
