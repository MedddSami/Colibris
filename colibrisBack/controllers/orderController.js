/*const Order = require("../models/orderModel");
const Article = require("../models/Article");
const User = require("../models/jwtUser");
const { getHistory } = require("./userController");

const createOrder = async (req, res) => {
  try {
    const { items, deliveryOption, deliveryDate } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    let totalPrice = 0;
    let totalPoints = 0;
    const orderItems = [];

    for (const item of items) {
      const article = await Article.findById(item.articleId);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.articleId} not found` });
      if (article.quantite < item.quantity)
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });

      orderItems.push({
        article: article._id,
        quantity: item.quantity,
        price: article.prix,
        points: article.points || 0,
      });

      totalPrice += article.prix * item.quantity;
      totalPoints += (article.points || 0) * item.quantity;
    }

    if (deliveryOption === "custom") {
      totalPrice += 7; // Add delivery fee
    }

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalPrice,
      totalPoints,
      deliveryOption,
      deliveryDate,
      deliveryFee: deliveryOption === "custom" ? 7 : 0,
      userInfo: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        location1: user.location1,
        location2: user.location2 || "none",
      },
    });

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "firstName lastName email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const confirmOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status !== "pending") {
      return res.status(400).json({ message: "Order already processed" });
    }

    for (const item of order.items) {
      const article = await Article.findById(item.article);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.article} not found` });
      if (article.quantite < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });
      }
      article.quantite -= item.quantity;
      await article.save();
    }

    order.status = "confirmed";
    await order.save();
    res.json(order);
  } catch (error) {
    console.error("Error confirming order:", error);
    res.status(500).json({ message: "Server error" });
  }
};
const getUserPoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId, "points");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ points: user.points });
  } catch (error) {
    console.error("Error fetching user points:", error);
    res
      .status(500)
      .json({ message: "Error fetching user points", error: error.message });
  }
};

module.exports = { createOrder, getAllOrders, confirmOrder, getUserPoints };*/

/*const Order = require("../models/orderModel");
const Article = require("../models/Article");
const User = require("../models/jwtUser");
const { getHistory } = require("./userController");

const createOrder = async (req, res) => {
  try {
    const { items, deliveryOption, deliveryDate, usePoints } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    let totalPrice = 0;
    let totalPoints = 0;
    const orderItems = [];

    for (const item of items) {
      const article = await Article.findById(item.articleId);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.articleId} not found` });
      if (article.quantite < item.quantity)
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });

      orderItems.push({
        article: article._id,
        quantity: item.quantity,
        price: article.prix,
        points: article.points || 0,
      });

      totalPrice += article.prix * item.quantity;
      totalPoints += (article.points || 0) * item.quantity;
    }

    if (deliveryOption === "custom") {
      totalPrice += 7; // Add delivery fee
    }

    if (usePoints && user.points < totalPoints) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalPrice,
      totalPoints,
      deliveryOption,
      deliveryDate,
      deliveryFee: deliveryOption === "custom" ? 7 : 0,
      paidWithPoints: usePoints,
      userInfo: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        location1: user.location1,
        location2: user.location2 || "none",
      },
    });

    if (usePoints) {
      user.points -= totalPoints;
      await user.save();
    }

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "firstName lastName email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const confirmOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status !== "pending") {
      return res.status(400).json({ message: "Order already processed" });
    }

    for (const item of order.items) {
      const article = await Article.findById(item.article);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.article} not found` });
      if (article.quantite < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });
      }
      article.quantite -= item.quantity;
      await article.save();
    }

    order.status = "confirmed";
    await order.save();
    res.json(order);
  } catch (error) {
    console.error("Error confirming order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserPoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId, "points");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ points: user.points });
  } catch (error) {
    console.error("Error fetching user points:", error);
    res
      .status(500)
      .json({ message: "Error fetching user points", error: error.message });
  }
};

module.exports = { createOrder, getAllOrders, confirmOrder, getUserPoints };*/

/*const Order = require("../models/orderModel");
const Article = require("../models/Article");
const RefillArticle = require("../models/RefillArticle");
const User = require("../models/jwtUser");
const { getHistory } = require("./userController");

const createOrder = async (req, res) => {
  try {
    const { items, deliveryOption, deliveryDate, usePoints, type } = req.body;
    if (!type || !["shop", "refill"].includes(type)) {
      return res.status(400).json({ message: "Invalid order type" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    let totalPrice = 0;
    let totalPoints = 0;
    const orderItems = [];

    const Model = type === "shop" ? Article : RefillArticle;
    const stockField = type === "shop" ? "quantite" : "stock";

    for (const item of items) {
      const article = await Model.findById(item.articleId);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.articleId} not found` });
      if (article[stockField] < item.quantity)
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });

      orderItems.push({
        article: article._id,
        modelType: type === "shop" ? "Article" : "RefillArticle",
        quantity: item.quantity,
        price: item.price || article.prix,
        points: article.points || 0,
        volume: item.volume || null,
      });

      totalPrice += (item.price || article.prix) * item.quantity;
      totalPoints += (article.points || 0) * item.quantity;
    }

    if (deliveryOption === "custom") {
      totalPrice += 7; // Add delivery fee
    }

    if (usePoints && user.points < totalPoints) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalPrice,
      totalPoints,
      deliveryOption,
      deliveryDate,
      deliveryFee: deliveryOption === "custom" ? 7 : 0,
      paidWithPoints: usePoints,
      type,
      userInfo: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        location1: user.location1,
        location2: user.location2 || "none",
      },
    });

    if (usePoints) {
      user.points -= totalPoints;
      await user.save();
    }

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "firstName lastName email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const confirmOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status !== "pending") {
      return res.status(400).json({ message: "Order already processed" });
    }

    const Model = order.type === "shop" ? Article : RefillArticle;
    const stockField = order.type === "shop" ? "quantite" : "stock";

    for (const item of order.items) {
      const article = await Model.findById(item.article);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.article} not found` });
      if (article[stockField] < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });
      }
      article[stockField] -= item.quantity;
      await article.save();
    }

    order.status = "confirmed";
    await order.save();
    res.json(order);
  } catch (error) {
    console.error("Error confirming order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserPoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId, "points");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ points: user.points });
  } catch (error) {
    console.error("Error fetching user points:", error);
    res
      .status(500)
      .json({ message: "Error fetching user points", error: error.message });
  }
};

module.exports = { createOrder, getAllOrders, confirmOrder, getUserPoints };
*/

/*const Order = require("../models/orderModel");
const Article = require("../models/Article");
const RefillArticle = require("../models/RefillArticle");
const User = require("../models/jwtUser");
const { getHistory } = require("./userController");

const createOrder = async (req, res) => {
  try {
    const { items, deliveryOption, deliveryDate, usePoints, type } = req.body;
    if (!type || !["shop", "refill"].includes(type)) {
      return res.status(400).json({ message: "Invalid order type" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    let totalPrice = 0;
    let totalPoints = 0;
    const orderItems = [];

    const Model = type === "shop" ? Article : RefillArticle;
    const stockField = type === "shop" ? "quantite" : "stock";

    for (const item of items) {
      const article = await Model.findById(item.articleId);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.articleId} not found` });
      if (article[stockField] < item.quantity)
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });

      orderItems.push({
        article: article._id,
        modelType: type === "shop" ? "Article" : "RefillArticle",
        quantity: item.quantity,
        price: item.price || article.prix,
        points: article.points || 0,
        volume: item.volume || null,
      });

      totalPrice += (item.price || article.prix) * item.quantity;
      totalPoints += (article.points || 0) * item.quantity;
    }

    if (deliveryOption === "custom") {
      totalPrice += 7; // Add delivery fee
    }

    if (usePoints && user.points < totalPoints) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalPrice,
      totalPoints,
      deliveryOption,
      deliveryDate,
      deliveryFee: deliveryOption === "custom" ? 7 : 0,
      paidWithPoints: usePoints,
      type,
      userInfo: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        location1: user.location1,
        location2: user.location2 || "none",
      },
    });

    if (usePoints) {
      user.points -= totalPoints;
      await user.save();
    }

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "firstName lastName email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getRefillOrders = async (req, res) => {
  try {
    const orders = await Order.find({ type: "refill" })
      .populate("user", "firstName lastName email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching refill orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const confirmOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status !== "pending") {
      return res.status(400).json({ message: "Order already processed" });
    }

    const Model = order.type === "shop" ? Article : RefillArticle;
    const stockField = order.type === "shop" ? "quantite" : "stock";

    for (const item of order.items) {
      const article = await Model.findById(item.article);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.article} not found` });
      if (article[stockField] < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });
      }
      article[stockField] -= item.quantity;
      await article.save();
    }

    order.status = "confirmed";
    await order.save();
    res.json(order);
  } catch (error) {
    console.error("Error confirming order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserPoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId, "points");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ points: user.points });
  } catch (error) {
    console.error("Error fetching user points:", error);
    res
      .status(500)
      .json({ message: "Error fetching user points", error: error.message });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getRefillOrders,
  confirmOrder,
  getUserPoints,
};*/
const Order = require("../models/orderModel");
const Article = require("../models/Article");
const RefillArticle = require("../models/RefillArticle");
const User = require("../models/jwtUser");
const { getHistory } = require("./userController");

const createOrder = async (req, res) => {
  try {
    const { items, deliveryOption, deliveryDate, usePoints, type } = req.body;
    if (!type || !["shop", "refill"].includes(type)) {
      return res.status(400).json({ message: "Invalid order type" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    let totalPrice = 0;
    let totalPoints = 0;
    const orderItems = [];

    const Model = type === "shop" ? Article : RefillArticle;
    const stockField = type === "shop" ? "quantite" : "stock";

    for (const item of items) {
      const article = await Model.findById(item.articleId);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.articleId} not found` });
      if (article[stockField] < item.quantity)
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });

      orderItems.push({
        article: article._id,
        modelType: type === "shop" ? "Article" : "RefillArticle",
        quantity: item.quantity,
        price: item.price || article.prix,
        points: article.points || 0,
        volume: item.volume || null,
      });

      totalPrice += (item.price || article.prix) * item.quantity;
      totalPoints += (article.points || 0) * item.quantity;
    }

    if (deliveryOption === "custom") {
      totalPrice += 7; // Add delivery fee
    }

    if (usePoints && user.points < totalPoints) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalPrice,
      totalPoints,
      deliveryOption,
      deliveryDate,
      deliveryFee: deliveryOption === "custom" ? 7 : 0,
      paidWithPoints: usePoints,
      type,
      userInfo: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        location1: user.location1,
        location2: user.location2 || "none",
      },
    });

    if (usePoints) {
      user.points -= totalPoints;
      await user.save();
    }

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "firstName lastName email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getShopOrders = async (req, res) => {
  try {
    const orders = await Order.find({ type: "shop" })
      .populate("user", "firstName lastName email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching shop orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getRefillOrders = async (req, res) => {
  try {
    const orders = await Order.find({ type: "refill" })
      .populate("user", "firstName lastName email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching refill orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const confirmOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status !== "pending") {
      return res.status(400).json({ message: "Order already processed" });
    }

    const Model = order.type === "shop" ? Article : RefillArticle;
    const stockField = order.type === "shop" ? "quantite" : "stock";

    for (const item of order.items) {
      const article = await Model.findById(item.article);
      if (!article)
        return res
          .status(404)
          .json({ message: `Article ${item.article} not found` });
      if (article[stockField] < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${article.nom}` });
      }
      article[stockField] -= item.quantity;
      await article.save();
    }

    order.status = "confirmed";
    await order.save();
    res.json(order);
  } catch (error) {
    console.error("Error confirming order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserPoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId, "points");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ points: user.points });
  } catch (error) {
    console.error("Error fetching user points:", error);
    res
      .status(500)
      .json({ message: "Error fetching user points", error: error.message });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getShopOrders,
  getRefillOrders,
  confirmOrder,
  getUserPoints,
};
