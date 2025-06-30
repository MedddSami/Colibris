const RefillCart = require("../models/RefillCart");

exports.addToCart = async (req, res) => {
  const userId = req.user.id;
  const { articleId, quantity } = req.body;

  try {
    if (!userId) {
      return res.status(400).json({ msg: "User ID is required" });
    }

    let cart = await RefillCart.findOne({ user: userId });

    if (!cart) {
      cart = new RefillCart({
        user: userId,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.article.toString() === articleId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ article: articleId, quantity });
    }

    await cart.save();
    res.json(cart);
  } catch (err) {
    console.error("Error adding to refill cart:", err);
    res.status(500).json({ msg: "Error adding to refill cart", error: err });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId } = req.params;

    const cart = await RefillCart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).send({ message: "Refill cart not found" });
    }

    const updatedItems = cart.items.filter(
      (item) => item.article.toString() !== articleId
    );
    cart.items = updatedItems;

    await cart.save();
    res.status(200).send(cart);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .send({ message: "Error removing item from refill cart", error });
  }
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await RefillCart.findOne({
      user: userId,
    }).populate("items.article");
    if (!cart) {
      return res.status(404).send({ message: "Refill cart not found " });
    }
    res.status(200).send(cart);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error retrieving refill cart", error });
  }
};

exports.updateCartItemQuantity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId, quantity } = req.body;

    const cart = await RefillCart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).send({ message: "Refill cart not found" });
    }

    const item = cart.items.find(
      (item) => item.article.toString() === articleId
    );
    if (!item) {
      return res.status(404).send({ message: "Item not found in refill cart" });
    }

    item.quantity = quantity;
    await cart.save();
    res.status(200).send(cart);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error updating refill cart item", error });
  }
};
