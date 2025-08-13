const Order = require("../models/orderModel");
const Article = require("../models/Article");
const RefillArticle = require("../models/RefillArticle");
const User = require("../models/jwtUser");
const { getHistory } = require("./userController");
const moment = require("moment");
const sendEmail = require("../utils/sendEmail");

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
        !user[field] ||
        (typeof user[field] === "string" && user[field].trim() === "")
    );
    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `User is missing required fields: ${missingFields.join(", ")}`,
      });
    }

    let totalPrice = 0;
    let totalPoints = 0;
    let totalCO2 = 0;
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

      const CO2Value =
        type === "refill" ? article.CO2_refill || 0 : article.CO2 || 0;

      orderItems.push({
        article: article._id,
        modelType: type === "shop" ? "Article" : "RefillArticle",
        quantity: item.quantity,
        price: item.price || article.prix,
        points: article.points || 0,
        CO2: item.CO2 || CO2Value,
        volume: item.volume || null,
      });

      totalPrice += (item.price || article.prix) * item.quantity;
      totalPoints += (article.points || 0) * item.quantity;
      totalCO2 += (item.CO2 || CO2Value) * item.quantity;
    }

    if (deliveryOption === "custom") {
      totalPrice += 7;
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

    // Parse deliveryDate from DD/MM/YYYY to a JavaScript Date object
    let parsedDeliveryDate;
    if (deliveryDate) {
      parsedDeliveryDate = moment(deliveryDate, "DD/MM/YYYY").toDate();
      if (!moment(deliveryDate, "DD/MM/YYYY").isValid()) {
        return res
          .status(400)
          .json({ message: "Invalid delivery date format. Use DD/MM/YYYY" });
      }
    } else {
      return res.status(400).json({ message: "Delivery date is required" });
    }

    const pointsValue = adjustedPointsToUse * 0.1;
    const adjustedTotalPrice = totalPrice - pointsValue;

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalPrice: adjustedTotalPrice,
      totalPoints,
      totalCO2,
      deliveryOption,
      deliveryDate: parsedDeliveryDate,
      deliveryFee: deliveryOption === "custom" ? 7 : 0,
      paidWithPoints: usePoints,
      pointsUsed: adjustedPointsToUse,
      paymentMethod,
      type,
      userInfo: {
        name: user.name,
        email: user.email,
        number: user.number[0] || "",
        location: user.location || "",
      },
    });

    if (usePoints || adjustedPointsToUse > 0) {
      user.points -= usePoints ? totalPoints : adjustedPointsToUse;
    }
    user.CO2Saved = (user.CO2Saved || 0) + totalCO2;
    await user.save();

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

const getUserRefillOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id,
      type: "refill",
      status: "confirmed",
    })
      .populate("user", "name email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching user refill orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserShopOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id,
      type: "shop",
      status: "confirmed",
    })
      .populate("user", "name email")
      .populate("items.article", "nom");
    res.json(orders);
  } catch (error) {
    console.error("Error fetching user shop orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const confirmOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.article", "nom");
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
      // Ensure CO2_refill is set for RefillArticle to avoid validation error
      if (order.type === "refill" && article.CO2_refill == null) {
        article.CO2_refill = 0;
      }
      await article.save();
    }

    order.status = "confirmed";
    await order.save();

    // Send email notification to user
    const itemsList = order.items
      .map((item) => `${item.article.nom} (Quantity: ${item.quantity})`)
      .join(", ");
    await sendEmail(
      order.user.email,
      "Commande confirmée",
      `Mr/Mme ${
        order.user.name || ""
      }, Votre demande a été confirmé. Produits ${itemsList}. Prix total: ${order.totalPrice.toFixed(
        2
      )} Date de livraison: ${
        order.deliveryOption === "custom" ? "Custom" : "Collection"
      } on ${moment(order.deliveryDate).format("DD/MM/YYYY")}.`
    );

    res.json(order);
  } catch (error) {
    console.error("Error confirming order:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.article", "nom");
    if (!order) return res.status(404).json({ message: "Order not found" });

    const Model = order.type === "shop" ? Article : RefillArticle;
    const stockField = order.type === "shop" ? "quantite" : "stock";

    // Restore stock for each item in the order
    for (const item of order.items) {
      const article = await Model.findById(item.article);
      if (!article) {
        console.warn(
          `Article ${item.article} not found during deletion, skipping stock restoration`
        );
        continue;
      }
      article[stockField] += item.quantity;
      // Ensure CO2_refill is set for RefillArticle to avoid validation error
      if (order.type === "refill" && article.CO2_refill == null) {
        article.CO2_refill = 0;
      }
      await article.save();
    }

    // Send email notification to user before deleting
    const itemsList = order.items
      .map((item) => `${item.article.nom} (Quantity: ${item.quantity})`)
      .join(", ");
    await sendEmail(
      order.user.email,
      "Commande refusée",
      `Mr/Mme ${
        order.user.name || ""
      }, votre commande a été refusé. Produits: ${itemsList}. Contactez-nous si vous avez des questions.`
    );

    // Delete the order
    await Order.deleteOne({ _id: req.params.id });
    res.status(200).json({ message: "Order deleted successfully" });
  } catch (error) {
    console.error("Error deleting order:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getUserPoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId, "points CO2Saved");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ points: user.points, CO2Saved: user.CO2Saved });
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
  getUserRefillOrders,
  getUserShopOrders,
  confirmOrder,
  getUserPoints,
  deleteOrder,
};
