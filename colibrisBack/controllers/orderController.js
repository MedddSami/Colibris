/*const Order = require("../models/orderModel");
const Article = require("../models/Article");
const RefillArticle = require("../models/RefillArticle");
const User = require("../models/jwtUser");
const { getHistory } = require("./userController");

const createOrder = async (req, res) => {
  try {
    const {
      items,
      deliveryOption,
      deliveryDate,
      usePoints,
      pointsToUse,
      type,
    } = req.body;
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

    let paymentMethod = usePoints ? "points" : "money";
    if (pointsToUse > 0) {
      paymentMethod = "hybrid";
    }

    if (usePoints && user.points < totalPoints) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    if (pointsToUse > user.points) {
      return res
        .status(400)
        .json({ message: "Points to use exceed available points" });
    }

    // Adjust total price based on points used (1 point = 0.1 TND)
    const pointsValue = pointsToUse * 0.1;
    const adjustedTotalPrice = totalPrice - pointsValue;

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalPrice: adjustedTotalPrice,
      totalPoints,
      deliveryOption,
      deliveryDate,
      deliveryFee: deliveryOption === "custom" ? 7 : 0,
      paidWithPoints: usePoints,
      pointsUsed: pointsToUse || 0,
      paymentMethod,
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

    if (usePoints || pointsToUse > 0) {
      user.points -= usePoints ? totalPoints : pointsToUse;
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
};*/
const Order = require("../models/orderModel");
const Article = require("../models/Article");
const RefillArticle = require("../models/RefillArticle");
const User = require("../models/jwtUser");
const { getHistory } = require("./userController");

const createOrder = async (req, res) => {
  try {
    const {
      items,
      deliveryOption,
      deliveryDate,
      usePoints,
      pointsToUse,
      type,
    } = req.body;
    if (!type || !["shop", "refill"].includes(type)) {
      return res.status(400).json({ message: "Invalid order type" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Validate required user fields
    const requiredFields = ["name", "email", "number", "location"];
    const missingFields = requiredFields.filter(
      (field) =>
        !user[field] || (Array.isArray(user[field]) && user[field].length === 0)
    );
    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `User is missing required fields: ${missingFields.join(", ")}`,
      });
    }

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

    let paymentMethod = usePoints ? "points" : "money";
    let adjustedPointsToUse = pointsToUse || 0;
    if (adjustedPointsToUse > 0) {
      paymentMethod = "hybrid";
    }

    if (usePoints && user.points < totalPoints) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    if (adjustedPointsToUse > user.points) {
      return res
        .status(400)
        .json({ message: "Points to use exceed available points" });
    }

    // Adjust total price based on points used (1 point = 0.1 TND)
    const pointsValue = adjustedPointsToUse * 0.1;
    const adjustedTotalPrice = totalPrice - pointsValue;

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalPrice: adjustedTotalPrice,
      totalPoints,
      deliveryOption,
      deliveryDate,
      deliveryFee: deliveryOption === "custom" ? 7 : 0,
      paidWithPoints: usePoints,
      pointsUsed: adjustedPointsToUse,
      paymentMethod,
      type,
      userInfo: {
        name: user.name,
        email: user.email,
        number: user.number[0] || "", // Use first phone number
        location: user.location[0] || "", // Use first location
        location2: user.location2 || "none",
      },
    });

    if (usePoints || adjustedPointsToUse > 0) {
      user.points -= usePoints ? totalPoints : adjustedPointsToUse;
      await user.save();
    }

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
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
      .populate("user", "name email")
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
      .populate("user", "name email")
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
