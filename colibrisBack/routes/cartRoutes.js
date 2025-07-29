const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, cartController.getCart);

router.post("/add", authMiddleware, cartController.addToCart);

router.delete(
  "/remove/:articleId",
  authMiddleware,
  cartController.removeFromCart
);

router.put("/update", authMiddleware, cartController.updateCartItemQuantity);
router.delete("/clear", authMiddleware, cartController.clearCart);

module.exports = router;
