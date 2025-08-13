const JWTUser = require("../models/jwtUser");
const Reservation = require("../models/reservation");
const Collection = require("../models/collection");
const Order = require("../models/orderModel");
const Action = require("../models/action");

exports.getMetrics = async (req, res) => {
  try {
    const totalUsers = await JWTUser.countDocuments();
    const totalReservations = await Reservation.countDocuments();
    const totalCollections = await Collection.countDocuments();

    const shopOrders = await Order.find({ type: "shop", status: "confirmed" });
    const shopRevenue = shopOrders.reduce(
      (sum, order) => sum + order.totalPrice,
      0
    );

    const actions = await Action.find();
    const donatedPoints = actions.reduce(
      (sum, action) =>
        sum +
        action.donations.reduce(
          (donationSum, donation) => donationSum + donation.points,
          0
        ),
      0
    );

    const totalActions = await Action.countDocuments();

    res.json({
      totalUsers,
      totalReservations,
      totalCollections,
      shopRevenue,
      donatedPoints,
      totalActions,
    });
  } catch (error) {
    console.error("Error fetching metrics:", error);
    res.status(500).json({ message: "Error fetching metrics" });
  }
};
