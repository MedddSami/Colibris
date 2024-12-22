const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const authMiddleware = require("../middleware/authMiddleware");

// Route to get the current user's cart
router.get("/", authMiddleware, cartController.getCart);

// Route to add an item to the cart (or update its quantity if it already exists)
router.post("/add", authMiddleware, cartController.addToCart);

// Route to remove an item from the cart
router.delete(
  "/remove/:articleId",
  authMiddleware,
  cartController.removeFromCart
);

// Route to update the quantity of an item in the cart
router.put("/update", authMiddleware, cartController.updateCartItemQuantity);

module.exports = router;
