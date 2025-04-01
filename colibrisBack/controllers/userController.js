/*const Reservation = require("../models/reservation");
const Collection = require("../models/collection");
const JWTUser = require("../models/jwtUser");
const schedule = require("node-schedule");
const sendEmail = require("../utils/sendEmail");
const jwtUser = require("../models/jwtUser");

exports.getAvailableCollectionsByLocation = async (location) => {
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

  exports.updateUserInfo = async (req, res) => {
    const { userId } = req.params;
    const { name, email, number, location } = req.body;

    // Validation des champs
    if (!name || !email || !number || !location) {
      return res
        .status(400)
        .json({ msg: "Veuillez renseigner tous les champs" });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ msg: "Email invalide" });
    }

    if (!/^\d{8}$/.test(number)) {
      return res
        .status(400)
        .json({ msg: "Le numéro doit comporter 8 chiffres" });
    }

    try {
      const user = await JWTUser.findById(userId);
      if (!user) {
        return res.status(404).json({ msg: "Utilisateur non trouvé" });
      }

      // Mise à jour des informations de l'utilisateur
      user.name = name || user.name;
      user.email = email || user.email;
      user.number = number || user.number;
      user.location = location || user.location;

      await user.save();
      res
        .status(200)
        .json({ msg: "Informations mises à jour avec succès", user });
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ msg: "Erreur serveur" });
    }
  };

  exports.changePassword = async (req, res) => {
    const { userId } = req.params;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res
        .status(400)
        .json({ msg: "Veuillez renseigner tous les champs" });
    }

    try {
      const user = await JWTUser.findById(userId);
      if (!user) {
        return res.status(404).json({ msg: "Utilisateur non trouvé" });
      }

      // Vérifier l'ancien mot de passe
      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        return res
          .status(400)
          .json({ msg: "L'ancien mot de passe est incorrect" });
      }

      // Hash du nouveau mot de passe
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);

      await user.save();
      res.status(200).json({ msg: "Mot de passe mis à jour avec succès" });
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ msg: "Erreur serveur" });
    }
  };
};*/

const Reservation = require("../models/reservation");
const Collection = require("../models/collection");
const JWTUser = require("../models/jwtUser");
const schedule = require("node-schedule");
const sendEmail = require("../utils/sendEmail");
const bcrypt = require("bcrypt");
const validator = require("validator");

exports.getAvailableCollectionsByLocation = async (location) => {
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

const moment = require("moment");

exports.getAvailableCollections = async (req, res) => {
  const { location } = req.user;
  try {
    const collections = await exports.getAvailableCollectionsByLocation(
      location
    );

    // Convert MongoDB Date format to "YYYY-MM-DD"
    const formattedCollections = collections.map((collection) => {
      return {
        ...collection._doc,
        date: moment(collection.date).format("DD/MM/YYYY"), // Format the date and time
      };
    });
    console.log("Formatted collections:", formattedCollections);
    res.json(formattedCollections);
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

    collection.booked = true;
    await collection.save();
    res
      .status(201)
      .json({ msg: "Reservation successful", reservation: newReservation });
  } catch (err) {
    console.error(err.message);
    if (!res.headersSent) {
      res.status(500).send("Server error");
    }
  }
};

// ✅ Ensure updateUserInfo is correctly exported
exports.updateUserInfo = async (req, res) => {
  const { userId } = req.params;
  const { name, email, number, location } = req.body;

  if (!name || !email || !number || !location) {
    return res.status(400).json({ msg: "Veuillez renseigner tous les champs" });
  }
  if (!validator.isEmail(email)) {
    return res.status(400).json({ msg: "Email invalide" });
  }
  if (!/^\d{8}$/.test(number)) {
    return res.status(400).json({ msg: "Le numéro doit comporter 8 chiffres" });
  }

  try {
    const user = await JWTUser.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "Utilisateur non trouvé" });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.number = number || user.number;
    user.location = location || user.location;

    await user.save();
    res
      .status(200)
      .json({ msg: "Informations mises à jour avec succès", user });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Erreur serveur" });
  }
};

// ✅ Ensure changePassword is correctly exported
exports.changePassword = async (req, res) => {
  const { userId } = req.params;
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({ msg: "Veuillez renseigner tous les champs" });
  }

  try {
    const user = await JWTUser.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "Utilisateur non trouvé" });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ msg: "L'ancien mot de passe est incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    await user.save();
    res.status(200).json({ msg: "Mot de passe mis à jour avec succès" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Erreur serveur" });
  }
};
