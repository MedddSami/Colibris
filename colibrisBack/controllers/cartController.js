/*const Cart = require("../models/Cart");
const Article = require("../models/Article");

// Add or update item in the cart
exports.addToCart = async (req, res) => {
  const userId = req.user.id;
  const { articleId, quantity } = req.body;

  try {
    if (!userId) {
      return res.status(400).json({ msg: "User ID is required" });
    }

    if (!articleId || !quantity || quantity < 1) {
      return res
        .status(400)
        .json({ msg: "Article ID and valid quantity are required" });
    }

    // Check if article exists and has sufficient stock
    const article = await Article.findById(articleId);
    if (!article) {
      return res.status(404).json({ msg: "Article not found" });
    }
    if (article.quantite < quantity) {
      return res.status(400).json({ msg: "Insufficient stock" });
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = new Cart({
        user: userId,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.article.toString() === articleId
    );

    if (existingItem) {
      // Check if updated quantity exceeds stock
      if (article.quantite < existingItem.quantity + quantity) {
        return res.status(400).json({ msg: "Insufficient stock" });
      }
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ article: articleId, quantity });
    }

    await cart.save();
    await cart.populate("items.article");
    res.json(cart);
  } catch (err) {
    console.error("Error adding to cart:", err);
    res.status(500).json({ msg: "Error adding to cart", error: err.message });
  }
};

// Remove item from the cart
exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId } = req.params;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).send({ message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.article.toString() !== articleId
    );

    await cart.save();
    await cart.populate("items.article");
    res.status(200).send(cart);
  } catch (error) {
    console.error("Error removing item from cart:", error);
    res
      .status(500)
      .send({ message: "Error removing item from cart", error: error.message });
  }
};

// Get the current user's cart
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    let cart = await Cart.findOne({ user: userId }).populate("items.article");

    if (!cart) {
      return res.status(404).send({ message: "Cart not found" });
    }

    // Filter out items with null articles
    cart.items = cart.items.filter((item) => item.article !== null);
    await cart.save();

    res.status(200).send(cart);
  } catch (error) {
    console.error("Error retrieving cart:", error);
    res
      .status(500)
      .send({ message: "Error retrieving cart", error: error.message });
  }
};

// Update the quantity of an item in the cart
exports.updateCartItemQuantity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId, quantity } = req.body;

    if (!articleId || !quantity || quantity < 1) {
      return res
        .status(400)
        .send({ message: "Article ID and valid quantity are required" });
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).send({ message: "Cart not found" });
    }

    const item = cart.items.find(
      (item) => item.article.toString() === articleId
    );
    if (!item) {
      return res.status(404).send({ message: "Item not found in cart" });
    }

    // Check if article exists and has sufficient stock
    const article = await Article.findById(articleId);
    if (!article) {
      return res.status(404).json({ msg: "Article not found" });
    }
    if (article.quantite < quantity) {
      return res.status(400).json({ msg: "Insufficient stock" });
    }

    item.quantity = quantity;

    await cart.save();
    await cart.populate("items.article");
    res.status(200).send(cart);
  } catch (error) {
    console.error("Error updating cart item:", error);
    res
      .status(500)
      .send({ message: "Error updating cart item", error: error.message });
  }
};
*/
const Cart = require("../models/Cart");
const Article = require("../models/Article");

// Add or update item in the cart
exports.addToCart = async (req, res) => {
  const userId = req.user.id;
  const { articleId, quantity } = req.body;

  try {
    if (!userId || !articleId || !quantity || quantity < 1) {
      return res
        .status(400)
        .json({
          message: "User ID, article ID, and valid quantity are required",
        });
    }

    const article = await Article.findById(articleId);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }
    if (article.quantite < quantity) {
      return res
        .status(400)
        .json({ message: `Insufficient stock for ${article.nom}` });
    }
    if (!article.prix && article.prix !== 0) {
      return res
        .status(400)
        .json({ message: `Invalid price for ${article.nom}` });
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = new Cart({
        user: userId,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.article.toString() === articleId
    );

    if (existingItem) {
      if (article.quantite < existingItem.quantity + quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });
      }
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ article: articleId, quantity });
    }

    await cart.save();
    await cart.populate("items.article");
    res.json(cart);
  } catch (err) {
    console.error("Error adding to cart:", err);
    res
      .status(500)
      .json({ message: "Error adding to cart", error: err.message });
  }
};

// Remove item from the cart
exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId } = req.params;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.article.toString() !== articleId
    );

    await cart.save();
    await cart.populate("items.article");
    res.status(200).json(cart);
  } catch (error) {
    console.error("Error removing item from cart:", error);
    res
      .status(500)
      .json({ message: "Error removing item from cart", error: error.message });
  }
};

// Get the current user's cart
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    let cart = await Cart.findOne({ user: userId }).populate("items.article");

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter((item) => item.article !== null);
    await cart.save();

    res.status(200).json(cart);
  } catch (error) {
    console.error("Error retrieving cart:", error);
    res
      .status(500)
      .json({ message: "Error retrieving cart", error: error.message });
  }
};

// Update the quantity of an item in the cart
exports.updateCartItemQuantity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId, quantity } = req.body;

    if (!articleId || !quantity || quantity < 1) {
      return res
        .status(400)
        .json({ message: "Article ID and valid quantity are required" });
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find(
      (item) => item.article.toString() === articleId
    );
    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    const article = await Article.findById(articleId);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }
    if (article.quantite < quantity) {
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
    console.error("Error updating cart item:", error);
    res
      .status(500)
      .json({ message: "Error updating cart item", error: error.message });
  }
};
