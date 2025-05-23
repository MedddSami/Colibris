const Reservation = require("../models/reservation");
const Collection = require("../models/collection");
const JWTUser = require("../models/jwtUser");
const History = require("../models/History");
const sendEmail = require("../utils/sendEmail");
const moment = require("moment");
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

exports.getAvailableCollections = async (req, res) => {
  const { location } = req.user;
  try {
    const collections = await exports.getAvailableCollectionsByLocation(
      location
    );

    const formattedCollections = collections.map((collection) => ({
      ...collection._doc,
      date: moment(collection.date).format("DD/MM/YYYY"),
    }));
    res.json(formattedCollections);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.bookCollection = async (req, res) => {
  const { id: collectionId } = req.params;
  if (!req.user) {
    return res.status(401).json({ msg: "User not authenticated" });
  }

  const userId = req.user.id;

  try {
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      return res.status(404).json({ msg: "Collection not found" });
    }

    const isFull = collection.maxCollection <= 0;

    const newReservation = new Reservation({
      user: userId,
      collection: collectionId,
      status: isFull ? "pending" : "confirmed",
      isPaid: false,
    });

    await newReservation.save();

    const now = new Date();
    const historyStatus = isFull
      ? "incoming"
      : collection.date > now
      ? "incoming"
      : "done";

    const newHistory = new History({
      user: userId,
      reservation: newReservation._id,
      status: historyStatus,
    });

    await newHistory.save();

    if (!isFull) {
      collection.maxCollection -= 1;
      await collection.save();
    }

    const user = await JWTUser.findById(userId);
    await sendEmail(
      user.email,
      isFull ? "Demande de réservation en attente" : "Réservation confirmée",
      isFull
        ? `Votre demande de réservation pour ${collection.title} le ${moment(
            collection.date
          ).format("DD/MM/YYYY")} à ${
            collection.time
          } est en attente de confirmation.`
        : `Votre réservation pour ${collection.title} le ${moment(
            collection.date
          ).format("DD/MM/YYYY")} à ${collection.time} a été confirmée.`
    );

    return res.status(201).json({
      msg: isFull
        ? "Collection is full. Your reservation request has been sent to the admin."
        : "Reservation successful",
      reservation: newReservation,
    });
  } catch (err) {
    console.error("Error during booking process:", err);
    res.status(500).send("Server error");
  }
};

exports.getHistory = async (req, res) => {
  const userId = req.user.id;

  try {
    const history = await History.find({ user: userId }).populate({
      path: "reservation",
      populate: [{ path: "collection" }, { path: "suggestedCollection" }],
    });

    res.status(200).json(history);
  } catch (err) {
    console.error("Error retrieving history:", err);
    res.status(500).send("Server error");
  }
};

exports.reportReservation = async (req, res) => {
  const { id: reservationId, suggestedCollectionId } = req.params;
  const userId = req.user.id;

  try {
    const reservation = await Reservation.findById(reservationId).populate(
      "collection"
    );
    if (!reservation) {
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.user.toString() !== userId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    if (!["pending", "confirmed"].includes(reservation.status)) {
      return res.status(400).json({
        msg: "Only pending or confirmed reservations can be reported",
      });
    }

    const newCollection = await Collection.findById(suggestedCollectionId);
    if (!newCollection) {
      return res.status(404).json({ msg: "Suggested collection not found" });
    }

    // Validate required fields for the suggested collection
    if (
      !newCollection.title ||
      !newCollection.location ||
      !newCollection.date ||
      !newCollection.time ||
      newCollection.maxCollection == null
    ) {
      return res
        .status(400)
        .json({ msg: "Suggested collection is missing required fields" });
    }

    if (newCollection.maxCollection <= 0) {
      return res
        .status(400)
        .json({ msg: "No slots available in the suggested collection" });
    }

    reservation.status = "reported";
    reservation.suggestedCollection = suggestedCollectionId;
    await reservation.save();

    const history = await History.findOne({ reservation: reservationId });
    if (history) {
      history.status = "reported";
      await history.save();
    }

    const admin = await JWTUser.findOne({ role: "admin" });
    if (admin) {
      await sendEmail(
        admin.email,
        "Nouvelle suggestion de date",
        `L'utilisateur ${
          req.user.name
        } a suggéré une nouvelle date pour la réservation: ${
          newCollection.title
        } le ${moment(newCollection.date).format("DD/MM/YYYY")} à ${
          newCollection.time
        }.`
      );
    }

    res.json({ msg: "New date suggested", reservation });
  } catch (err) {
    console.error("Error reporting reservation:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.respondToSuggestedCollection = async (req, res) => {
  const { id: reservationId } = req.params;
  const { decision } = req.body;
  const userId = req.user.id;

  try {
    const reservation = await Reservation.findById(reservationId).populate(
      "collection suggestedCollection"
    );

    if (!reservation) {
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.user.toString() !== userId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    if (reservation.status !== "reported") {
      return res.status(400).json({ msg: "No suggestion to respond to" });
    }

    if (decision === "accept") {
      const newCollection = await Collection.findById(
        reservation.suggestedCollection
      );
      if (!newCollection) {
        return res.status(404).json({ msg: "Suggested collection not found" });
      }

      // Validate required fields for the suggested collection
      if (
        !newCollection.title ||
        !newCollection.location ||
        !newCollection.date ||
        !newCollection.time ||
        newCollection.maxCollection == null
      ) {
        console.error("Invalid collection data:", newCollection);
        return res
          .status(400)
          .json({ msg: "Suggested collection is missing required fields" });
      }

      if (newCollection.maxCollection <= 0) {
        return res
          .status(400)
          .json({ msg: "No slots available in the suggested collection" });
      }

      reservation.collection = reservation.suggestedCollection;
      reservation.status = "confirmed";
      reservation.suggestedCollection = null;

      newCollection.maxCollection -= 1;
      await newCollection.save();

      const now = new Date();
      const history = await History.findOne({ reservation: reservation._id });
      if (history) {
        history.status = newCollection.date > now ? "incoming" : "done";
        await history.save();
      }

      await sendEmail(
        req.user.email,
        "Réservation confirmée",
        `Votre réservation pour ${newCollection.title} le ${moment(
          newCollection.date
        ).format("DD/MM/YYYY")} à ${newCollection.time} a été confirmée.`
      );
    } else if (decision === "refuse") {
      reservation.status = "pending";
      reservation.suggestedCollection = null;

      const history = await History.findOne({ reservation: reservation._id });
      if (history) {
        history.status = "incoming";
        await history.save();
      }

      const admin = await JWTUser.findOne({ role: "admin" });
      if (admin) {
        await sendEmail(
          admin.email,
          "Suggestion de date refusée",
          `L'utilisateur ${req.user.name} a refusé la date suggérée pour la réservation.`
        );
      }
    } else {
      return res.status(400).json({ msg: "Invalid decision" });
    }

    await reservation.save();
    return res
      .status(200)
      .json({ msg: `Suggestion ${decision}ed`, reservation });
  } catch (err) {
    console.error("Error responding to suggestion:", err);
    res.status(500).send("Server error");
  }
};

exports.cancelReservation = async (req, res) => {
  const { id: reservationId } = req.params;
  const userId = req.user.id;

  try {
    const reservation = await Reservation.findById(reservationId).populate(
      "collection"
    );
    if (!reservation) {
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.user.toString() !== userId) {
      return res.status(403).json({ msg: "Unauthorized" });
    }

    if (!["pending", "confirmed"].includes(reservation.status)) {
      return res.status(400).json({
        msg: "Only pending or confirmed reservations can be cancelled",
      });
    }

    reservation.status = "cancelled";
    await reservation.save();

    const history = await History.findOne({ reservation: reservation._id });
    if (history) {
      history.status = "cancelled";
      await history.save();
    }

    if (reservation.collection && reservation.status === "confirmed") {
      const collection = await Collection.findById(reservation.collection);
      if (collection) {
        collection.maxCollection += 1;
        await collection.save();
      }
    }

    const user = await JWTUser.findById(userId);
    await sendEmail(
      user.email,
      "Réservation annulée",
      `Votre réservation pour ${reservation.collection.title} le ${moment(
        reservation.collection.date
      ).format("DD/MM/YYYY")} à ${reservation.collection.time} a été annulée.`
    );

    res.status(200).json({ msg: "Reservation cancelled" });
  } catch (err) {
    console.error("Error cancelling reservation:", err);
    res.status(500).send("Server error");
  }
};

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
