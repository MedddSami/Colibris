const express = require("express");
const router = express.Router();
const RefillCart = require("./../models/RefillCart");
const auth = require("./../middleware/authMiddleware");

// GET user cart
router.get("/", auth, async (req, res) => {
  try {
    const cart = await RefillCart.findOne({ userId: req.user.id }).populate(
      "items.article"
    );
    if (!cart) {
      return res.status(200).json({ items: [] });
    }
    res.status(200).json(cart);
  } catch (error) {
    console.error("Error fetching refill cart:", error);
    res
      .status(500)
      .json({ message: "Error fetching refill cart", error: error.message });
  }
});

// POST add item to cart
router.post("/add", auth, async (req, res) => {
  try {
    const { articleId, quantity, volume, price } = req.body;
    if (!articleId || !quantity || !volume || !price) {
      return res.status(400).json({
        message: "Missing required fields: articleId, quantity, volume, price",
      });
    }

    let cart = await RefillCart.findOne({ userId: req.user.id });
    if (!cart) {
      cart = new RefillCart({ userId: req.user.id, items: [] });
    }

    const existingItemIndex = cart.items.findIndex(
      (item) => item.article.toString() === articleId && item.volume === volume
    );

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += quantity;
      cart.items[existingItemIndex].price = price;
    } else {
      cart.items.push({ article: articleId, quantity, volume, price });
    }

    await cart.save();
    await cart.populate("items.article");
    res.status(200).json({ message: "Item added to refill cart", cart });
  } catch (error) {
    console.error("Error adding to refill cart:", error);
    res
      .status(400)
      .json({ message: "Error adding to refill cart", error: error.message });
  }
});

// PUT update cart item
router.put("/update", auth, async (req, res) => {
  try {
    const { articleId, quantity, volume, price } = req.body;
    if (!articleId || !quantity || !volume || !price) {
      return res.status(400).json({
        message: "Missing required fields: articleId, quantity, volume, price",
      });
    }

    const cart = await RefillCart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.article.toString() === articleId && item.volume === volume
    );

    if (itemIndex >= 0) {
      cart.items[itemIndex].quantity = quantity;
      cart.items[itemIndex].price = price;
      await cart.save();
      await cart.populate("items.article");
      res.status(200).json({ message: "Cart updated successfully", cart });
    } else {
      res.status(404).json({ message: "Item not found in cart" });
    }
  } catch (error) {
    console.error("Error updating refill cart:", error);
    res
      .status(400)
      .json({ message: "Error updating refill cart", error: error.message });
  }
});

// DELETE remove item from cart
router.delete("/remove/:articleId", auth, async (req, res) => {
  try {
    const cart = await RefillCart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.article.toString() !== req.params.articleId
    );
    await cart.save();
    await cart.populate("items.article");
    res.status(200).json({ message: "Item removed from refill cart", cart });
  } catch (error) {
    console.error("Error removing from refill cart:", error);
    res.status(400).json({
      message: "Error removing from refill cart",
      error: error.message,
    });
  }
});

// DELETE clear entire cart
router.delete("/clear", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await RefillCart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Refill cart not found" });
    }

    cart.items = [];
    await cart.save();
    console.log(`Refill cart cleared for user ${userId}`);
    res.status(200).json({ message: "Refill cart cleared successfully", cart });
  } catch (error) {
    console.error("Error clearing refill cart:", error);
    res
      .status(500)
      .json({ message: "Error clearing refill cart", error: error.message });
  }
});

// NEW ENDPOINT: DELETE clear entire cart (alternative)
router.delete("/clear-cart", auth, async (req, res) => {
  try {
    console.log("DELETE /refill-cart/clear-cart called for user:", req.user.id);
    const userId = req.user.id;
    const cart = await RefillCart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Refill cart not found" });
    }

    cart.items = [];
    await cart.save();
    console.log(`Refill cart cleared for user ${userId} via /clear-cart`);
    res.status(200).json({ message: "Refill cart cleared successfully", cart });
  } catch (error) {
    console.error("Error clearing refill cart via /clear-cart:", error);
    res
      .status(500)
      .json({ message: "Error clearing refill cart", error: error.message });
  }
});

module.exports = router;
