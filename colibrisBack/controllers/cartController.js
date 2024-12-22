const Cart = require("../models/Cart");
const Article = require("../models/Article");

// Add or update item in the cart
exports.addToCart = async (req, res) => {
  const userId = req.user.id;
  const { articleId, quantity } = req.body;

  try {
    // Ensure the userId is set properly
    if (!userId) {
      return res.status(400).json({ msg: "User ID is required" });
    }

    // Check if a cart already exists for this user
    let cart = await Cart.findOne({ user: userId });

    // If no cart, create a new one
    if (!cart) {
      cart = new Cart({
        user: userId, // Correctly set the user ID
        items: [],
      });
    }

    // Check if the article already exists in the cart
    const existingItem = cart.items.find(
      (item) => item.article.toString() === articleId
    );

    if (existingItem) {
      // Update quantity if the item already exists
      existingItem.quantity += quantity;
    } else {
      // Add a new item to the cart
      cart.items.push({ article: articleId, quantity });
    }

    // Save the cart to the database
    await cart.save();

    res.json(cart);
  } catch (err) {
    console.error("Error adding to cart:", err);
    res.status(500).json({ msg: "Error adding to cart", error: err });
  }
};

// Remove item from the cart
exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId } = req.params;

    // Find the user's cart
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).send({ message: "Cart not found" });
    }

    // Remove the item from the cart
    const updatedItems = cart.items.filter(
      (item) => item.article.toString() !== articleId
    );
    cart.items = updatedItems;

    // Save the updated cart
    await cart.save();
    res.status(200).send(cart);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error removing item from cart", error });
  }
};

// Get the current user's cart
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log(userId);
    // Find the user's cart
    const cart = await Cart.findOne({
      user: userId,
    }).populate("items.article");
    if (!cart) {
      return res.status(404).send({ message: "Cart not found" });
    }

    res.status(200).send(cart);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error retrieving cart", error });
  }
};

// Update the quantity of an item in the cart
exports.updateCartItemQuantity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId, quantity } = req.body;

    // Find the user's cart
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).send({ message: "Cart not found" });
    }

    // Find the item in the cart
    const item = cart.items.find(
      (item) => item.article.toString() === articleId
    );
    if (!item) {
      return res.status(404).send({ message: "Item not found in cart" });
    }

    // Update the item quantity
    item.quantity = quantity;

    // Save the updated cart
    await cart.save();
    res.status(200).send(cart);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error updating cart item", error });
  }
};
