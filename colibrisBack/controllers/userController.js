const Reservation = require("../models/reservation");
const Collection = require("../models/collection");
const JWTUser = require("../models/jwtUser");
const schedule = require("node-schedule");
const sendEmail = require("../utils/sendEmail");
const jwtUser = require("../models/jwtUser");

const getAvailableCollectionsByLocation = async (location) => {
  const currentDate = new Date();
  const futureDate = new Date();
  futureDate.setDate(currentDate.getDate() + 14);

  try {
    const collections = await Collection.find({
      location,
      date: { $gte: currentDate, $lte: futureDate },
    });
    return collections;
  } catch (err) {
    console.error(err.message);
    throw new Error("Server error");
  }
};

exports.getAvailableCollections = async (req, res) => {
  const { location } = req.user;
  try {
    const collections = await getAvailableCollectionsByLocation(location);
    res.json(collections);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

// book a collection and schedule a notification email
exports.bookCollection = async (req, res) => {
  const { collectionId, userId } = req.body;
  let status = "confirmed";

  try {
    const collection = await Collection.findById(collectionId);

    if (!collection) {
      return res.status(404).json({ msg: "Collection not found" });
    }

    const currentBookings = await Reservation.countDocuments({
      collection: collectionId,
    });

    if (currentBookings > collection.maxCollections) {
      status = "pending";
    }

    const existingReservation = await Reservation.findOne({
      user: userId,
      collection: collectionId,
    });

    if (existingReservation) {
      return res
        .status(400)
        .json({ msg: "You have already booked this collection" });
    }

    const newReservation = new Reservation({
      user: userId,
      collection: collectionId,
      status: status,
    });

    await newReservation.save();
  } catch (err) {
    console.error(err.message);
    if (!res.headersSent) {
      res.status(500).send("Server error");
    }
  }
};
