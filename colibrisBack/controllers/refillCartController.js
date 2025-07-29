const RefillCart = require("../models/RefillCart");
const Article = require("../models/Article");

exports.addToCart = async (req, res) => {
  const userId = req.user.id;
  const { articleId, quantity, volume } = req.body;

  try {
    if (!userId || !articleId || !quantity || quantity < 1 || !volume) {
      return res.status(400).json({
        message: "User ID, article ID, valid quantity, and volume are required",
      });
    }

    const article = await Article.findById(articleId);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }
    if (article.stock < quantity) {
      return res
        .status(400)
        .json({ message: `Insufficient stock for ${article.nom}` });
    }
    if (!article.prix && article.prix !== 0) {
      return res
        .status(400)
        .json({ message: `Invalid price for ${article.nom}` });
    }

    let cart = await RefillCart.findOne({ user: userId });

    if (!cart) {
      cart = new RefillCart({
        user: userId,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.article.toString() === articleId && item.volume === volume
    );

    if (existingItem) {
      if (article.stock < existingItem.quantity + quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });
      }
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ article: articleId, quantity, volume });
    }

    await cart.save();
    await cart.populate("items.article");
    res.json(cart);
  } catch (err) {
    console.error("Error adding to refill cart:", err);
    res
      .status(500)
      .json({ message: "Error adding to refill cart", error: err.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId } = req.params;

    const cart = await RefillCart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Refill cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.article.toString() !== articleId
    );

    await cart.save();
    await cart.populate("items.article");
    res.status(200).json(cart);
  } catch (error) {
    console.error("Error removing item from refill cart:", error);
    res
      .status(500)
      .json({
        message: "Error removing item from refill cart",
        error: error.message,
      });
  }
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    let cart = await RefillCart.findOne({ user: userId }).populate(
      "items.article"
    );

    if (!cart) {
      return res.status(404).json({ message: "Refill cart not found" });
    }

    cart.items = cart.items.filter((item) => item.article !== null);
    await cart.save();

    res.status(200).json(cart);
  } catch (error) {
    console.error("Error retrieving refill cart:", error);
    res
      .status(500)
      .json({ message: "Error retrieving refill cart", error: error.message });
  }
};

exports.updateCartItemQuantity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId, quantity, volume } = req.body;

    if (!articleId || !quantity || quantity < 1 || !volume) {
      return res
        .status(400)
        .json({
          message: "Article ID, valid quantity, and volume are required",
        });
    }

    const cart = await RefillCart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Refill cart not found" });
    }

    const item = cart.items.find(
      (item) => item.article.toString() === articleId && item.volume === volume
    );
    if (!item) {
      return res.status(404).json({ message: "Item not found in refill cart" });
    }

    const article = await Article.findById(articleId);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }
    if (article.stock < quantity) {
      return res
        .status(400)
        .json({ message: `Insufficient stock for ${article.nom}` });
    }
    if (!article.prix && article.prix !== 0) {
      return res
        .status(400)
        .json({ message: `Invalid price for ${article.nom}` });
    }

    item.quantity = quantity;

    await cart.save();
    await cart.populate("items.article");
    res.status(200).json(cart);
  } catch (error) {
    console.error("Error updating refill cart item:", error);
    res
      .status(500)
      .json({
        message: "Error updating refill cart item",
        error: error.message,
      });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await RefillCart.findOne({ user: userId });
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
};
