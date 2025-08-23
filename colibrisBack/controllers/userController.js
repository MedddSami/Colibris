const Reservation = require("../models/reservation");
const Collection = require("../models/collection");
const JWTUser = require("../models/jwtUser");
const History = require("../models/History");
const sendEmail = require("../utils/sendEmail");
const mongoose = require("mongoose");
const moment = require("moment");
const bcrypt = require("bcrypt");
const validator = require("validator");
const fs = require("fs");
const path = require("path");
const Action = require("../models/action");

const validGovernorates = [
  "Ariana",
  "Béja",
  "Ben Arous",
  "Bizerte",
  "Gabès",
  "Gafsa",
  "Jendouba",
  "Kairouan",
  "Kasserine",
  "Kébili",
  "Le Kef",
  "Mahdia",
  "Manouba",
  "Médenine",
  "Monastir",
  "Nabeul",
  "Sfax",
  "Sidi Bouzid",
  "Siliana",
  "Sousse",
  "Tataouine",
  "Tozeur",
  "Tunis",
  "Zaghouan",
];

exports.getUser = async (req, res) => {
  const userId = req.user.id;
  try {
    const user = await JWTUser.findById(userId).select(
      "name email number location profileImage points CO2Saved badge status"
    );
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    res.status(200).json(user);
  } catch (err) {
    console.error("Error fetching user:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.getAvailableCollectionsByLocation = async () => {
  const currentDate = new Date();
  try {
    const collections = await Collection.find({
      date: { $gte: currentDate },
    }).lean();
    return collections;
  } catch (err) {
    console.error("Error fetching collections:", err.message);
    throw new Error(`Error fetching collections: ${err.message}`);
  }
};

exports.getAvailableCollections = async (req, res) => {
  try {
    const collections = await exports.getAvailableCollectionsByLocation();
    const formattedCollections = collections.map((collection) => ({
      ...collection,
      date: moment(collection.date).format("DD/MM/YYYY"),
    }));
    res.json(formattedCollections);
    0;
  } catch (err) {
    console.error("Error in getAvailableCollections:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.getNextBookedCollection = async (req, res) => {
  const userId = req.user.id;
  try {
    const history = await History.find({ user: userId }).populate({
      path: "reservation",
      populate: { path: "collection" },
    });

    const futureReservations = history
      .filter(
        (entry) =>
          entry.reservation?.collection?.date &&
          entry.reservation.status === "confirmed" &&
          moment(entry.reservation.collection.date, "DD/MM/YYYY").isAfter(
            moment(),
            "day"
          )
      )
      .map((entry) => ({
        date: moment(entry.reservation.collection.date, "DD/MM/YYYY").toDate(),
      }))
      .sort((a, b) => a.date - b.date);

    if (futureReservations.length === 0) {
      return res.status(200).json({ date: null });
    }

    const nextDate = moment(futureReservations[0].date).format("DD/MM/YYYY");
    res.status(200).json({ date: nextDate });
  } catch (err) {
    console.error("Error fetching next booked collection:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.bookCollection = async (req, res) => {
  const { id: collectionId } = req.params;
  const {
    tempLocation,
    lat,
    lng,
    selectedTime,
    useFreeCollecte,
    tempPhone,
    collectionType,
    collectionTypeOther,
    estimatedVolume,
    estimatedVolumeOther,
  } = req.body;
  if (!req.user) {
    return res.status(401).json({ msg: "User not authenticated" });
  }

  const userId = req.user.id;

  try {
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      return res.status(404).json({ msg: "Collection not found" });
    }

    const user = await JWTUser.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    if (useFreeCollecte && (!user.freeCollectes || user.freeCollectes <= 0)) {
      return res.status(400).json({ msg: "No free collectes available" });
    }

    // Validate tempPhone if provided
    if (tempPhone && !/^\d{8}$/.test(tempPhone)) {
      return res
        .status(400)
        .json({ msg: "Temporary phone number must be 8 digits" });
    }

    // Validate collectionType
    const validCollectionTypes = [
      "Plastique",
      "Papier",
      "Verre",
      "Canettes",
      "Mixte",
      "Autre",
    ];
    if (!collectionType || !validCollectionTypes.includes(collectionType)) {
      return res
        .status(400)
        .json({ msg: "Invalid or missing collection type" });
    }

    // Validate collectionTypeOther if collectionType is "Autre"
    if (collectionType === "Autre" && !collectionTypeOther) {
      return res
        .status(400)
        .json({ msg: "Please specify collection type for 'Autre'" });
    }

    // Validate estimatedVolume
    const validVolumes = [
      "Un sac (20-30L)",
      "Carton (30-50L)",
      "Plusieurs sacs",
      "Autre",
    ];
    if (!estimatedVolume || !validVolumes.includes(estimatedVolume)) {
      return res
        .status(400)
        .json({ msg: "Invalid or missing estimated volume" });
    }

    // Validate estimatedVolumeOther if estimatedVolume is "Autre"
    if (estimatedVolume === "Autre" && !estimatedVolumeOther) {
      return res
        .status(400)
        .json({ msg: "Please specify estimated volume for 'Autre'" });
    }

    // Validate latitude and longitude if provided
    if ((lat && !lng) || (!lat && lng)) {
      return res.status(400).json({
        msg: "Both latitude and longitude must be provided if one is included",
      });
    }
    if (lat && lng && (isNaN(parseFloat(lat)) || isNaN(parseFloat(lng)))) {
      return res
        .status(400)
        .json({ msg: "Invalid latitude or longitude format" });
    }

    // Use user's location and coordinates if tempLocation is not provided
    const finalLocation = tempLocation || user.location;
    const finalLat = lat || user.latitude;
    const finalLng = lng || user.longitude;

    if (!finalLocation) {
      return res.status(400).json({ msg: "Location is required" });
    }
    if (!finalLat || !finalLng) {
      return res
        .status(400)
        .json({ msg: "Latitude and longitude are required" });
    }

    const isFull = collection.maxCollection <= 0;

    const newReservation = new Reservation({
      user: userId,
      collection: collectionId,
      status: isFull ? "pending" : "confirmed",
      isPaid: useFreeCollecte ? true : false,
      tempLocation: finalLocation,
      lat: parseFloat(finalLat), // Store as number
      lng: parseFloat(finalLng), // Store as number
      usedFreeCollecte: useFreeCollecte || false,
      selectedTime,
      tempPhone: tempPhone || null,
      collectionType,
      collectionTypeOther:
        collectionType === "Autre" ? collectionTypeOther : null,
      estimatedVolume,
      estimatedVolumeOther:
        estimatedVolume === "Autre" ? estimatedVolumeOther : null,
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
      user.points += 50;
      await user.save();
    }

    if (useFreeCollecte) {
      user.freeCollectes -= 1;
      await user.save();
    }

    await sendEmail(
      user.email,
      isFull ? "Demande de réservation en attente" : "Réservation confirmée",
      isFull
        ? `Votre demande de réservation pour ${collection.title} le ${moment(
            collection.date
          ).format(
            "DD/MM/YYYY"
          )} à ${selectedTime} est en attente de confirmation. Lieu temporaire: ${finalLocation}. Téléphone temporaire: ${
            tempPhone || "Non spécifié"
          }. Type de collecte: ${collectionType}${
            collectionTypeOther ? `: ${collectionTypeOther}` : ""
          }. Volume estimé: ${estimatedVolume}${
            estimatedVolumeOther ? `: ${estimatedVolumeOther}` : ""
          }. Paiement: ${
            useFreeCollecte
              ? "Collecte gratuite utilisée"
              : "En attente de paiement"
          }`
        : `Votre réservation pour ${collection.title} le ${moment(
            collection.date
          ).format(
            "DD/MM/YYYY"
          )} à ${selectedTime} a été confirmée. Lieu temporaire: ${finalLocation}. Téléphone temporaire: ${
            tempPhone || "Non spécifié"
          }. Type de collecte: ${collectionType}${
            collectionTypeOther ? `: ${collectionTypeOther}` : ""
          }. Volume estimé: ${estimatedVolume}${
            estimatedVolumeOther ? `: ${estimatedVolumeOther}` : ""
          }. Paiement: ${
            useFreeCollecte
              ? "Collecte gratuite utilisée"
              : "En attente de paiement"
          }`
    );

    return res.status(201).json({
      msg: isFull
        ? "Collection is full. Your reservation request has been sent to the admin."
        : "Reservation successful",
      reservation: newReservation,
    });
  } catch (err) {
    console.error("Error during booking:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.getHistory = async (req, res) => {
  const userId = req.user.id;

  try {
    const history = await History.find({ user: userId }).populate({
      path: "reservation",
      populate: [{ path: "collection" }, { path: "suggestedCollection" }],
    });

    const formattedHistory = history
      .filter((entry) => entry.reservation != null) // Skip entries with null reservations
      .map((entry) => ({
        ...entry._doc,
        reservation: {
          ...entry.reservation._doc,
          tempPhone: entry.reservation.tempPhone || "N/A",
          collectionType: entry.reservation.collectionType || "N/A",
          collectionTypeOther: entry.reservation.collectionTypeOther || "",
          estimatedVolume: entry.reservation.estimatedVolume || "N/A",
          estimatedVolumeOther: entry.reservation.estimatedVolumeOther || "",
          status: entry.reservation.status || "N/A",
        },
      }));

    res.status(200).json(formattedHistory);
  } catch (err) {
    console.error("Error retrieving history:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.reportReservation = async (req, res) => {
  const { id: reservationId, suggestedCollectionId } = req.params;
  const { selectedTime } = req.body;
  const userId = req.user.id;

  try {
    const reservation = await Reservation.findById(reservationId).populate(
      "collection"
    );
    if (!reservation) {
      console.log(`Reservation ${reservationId} not found`);
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.user.toString() !== userId) {
      console.log(
        `Unauthorized attempt to report reservation ${reservationId} by user ${userId}`
      );
      return res.status(403).json({ msg: "Unauthorized" });
    }

    if (!["pending", "confirmed"].includes(reservation.status)) {
      console.log(
        `Cannot report reservation ${reservationId} with status ${reservation.status}`
      );
      return res.status(400).json({
        msg: "Only pending or confirmed reservations can be reported",
      });
    }

    const newCollection = await Collection.findById(suggestedCollectionId);
    if (!newCollection) {
      console.log(`Suggested collection ${suggestedCollectionId} not found`);
      return res.status(404).json({ msg: "Suggested collection not found" });
    }

    // Validate required fields
    const missingFields = [];
    if (!newCollection.title) missingFields.push("title");
    if (!newCollection.date) missingFields.push("date");
    if (
      !newCollection.time ||
      !Array.isArray(newCollection.time) ||
      newCollection.time.length !== 2
    ) {
      missingFields.push("time");
    }
    if (newCollection.maxCollection == null)
      missingFields.push("maxCollection");
    if (newCollection.prix == null) missingFields.push("prix");

    if (missingFields.length > 0) {
      console.log(
        `Suggested collection ${suggestedCollectionId} is missing required fields: ${missingFields.join(
          ", "
        )}`
      );
      return res.status(400).json({
        msg: `Suggested collection is missing required fields: ${missingFields.join(
          ", "
        )}`,
      });
    }

    if (newCollection.maxCollection <= 0) {
      console.log(
        `No slots available in suggested collection ${suggestedCollectionId}`
      );
      return res
        .status(400)
        .json({ msg: "No slots available in the suggested collection" });
    }

    reservation.status = "reported";
    reservation.suggestedCollection = suggestedCollectionId;
    await reservation.save();
    console.log(`Reservation ${reservationId} updated to status 'reported'`);

    const history = await History.findOne({ reservation: reservationId });
    if (history) {
      history.status = "reported";
      await history.save();
      console.log(
        `History for reservation ${reservationId} updated to 'reported'`
      );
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
        } le ${moment(newCollection.date).format(
          "DD/MM/YYYY"
        )} à ${selectedTime}. Type de collecte: ${reservation.collectionType}${
          reservation.collectionTypeOther
            ? `: ${reservation.collectionTypeOther}`
            : ""
        }. Volume estimé: ${reservation.estimatedVolume}${
          reservation.estimatedVolumeOther
            ? `: ${reservation.estimatedVolumeOther}`
            : ""
        }.`
      );
      console.log(
        `Email sent to admin ${admin.email} for reservation ${reservationId}`
      );
    }

    res.json({ msg: "New date suggested", reservation });
  } catch (err) {
    console.error("Error reporting reservation:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.respondToSuggestedCollection = async (req, res) => {
  const { id: reservationId } = req.params;
  const { decision, selectedTime } = req.body;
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

      const missingFields = [];
      if (!newCollection.title) missingFields.push("title");
      if (!newCollection.date) missingFields.push("date");
      if (
        !newCollection.time ||
        !Array.isArray(newCollection.time) ||
        newCollection.time.length !== 2
      ) {
        missingFields.push("time");
      }
      if (newCollection.maxCollection == null)
        missingFields.push("maxCollection");
      if (newCollection.prix == null) missingFields.push("prix");

      if (missingFields.length > 0) {
        console.log(
          `Suggested collection ${
            reservation.suggestedCollection
          } is missing required fields: ${missingFields.join(", ")}`
        );
        return res.status(400).json({
          msg: `Suggested collection is missing required fields: ${missingFields.join(
            ", "
          )}`,
        });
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
        ).format(
          "DD/MM/YYYY"
        )} à ${selectedTime} a été confirmée. Type de collecte: ${
          reservation.collectionType
        }${
          reservation.collectionTypeOther
            ? `: ${reservation.collectionTypeOther}`
            : ""
        }. Volume estimé: ${reservation.estimatedVolume}${
          reservation.estimatedVolumeOther
            ? `: ${reservation.estimatedVolumeOther}`
            : ""
        }.`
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
          `L'utilisateur ${
            req.user.name
          } a refusé la date suggérée pour la réservation. Type de collecte: ${
            reservation.collectionType
          }${
            reservation.collectionTypeOther
              ? `: ${reservation.collectionTypeOther}`
              : ""
          }. Volume estimé: ${reservation.estimatedVolume}${
            reservation.estimatedVolumeOther
              ? `: ${reservation.estimatedVolumeOther}`
              : ""
          }.`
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
    console.log(
      `Attempting to cancel reservation ${reservationId} for user ${userId}`
    );
    const reservation = await Reservation.findById(reservationId).populate(
      "collection"
    );
    if (!reservation) {
      console.log(`Reservation ${reservationId} not found`);
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.user.toString() !== userId) {
      console.log(
        `Unauthorized attempt to cancel reservation ${reservationId} by user ${userId}`
      );
      return res.status(403).json({ msg: "Unauthorized" });
    }

    if (!["pending", "confirmed"].includes(reservation.status)) {
      console.log(
        `Cannot cancel reservation ${reservationId} with status ${reservation.status}`
      );
      return res.status(400).json({
        msg: "Only pending or confirmed reservations can be cancelled",
      });
    }

    reservation.status = "cancelled";
    await reservation.save();
    console.log(`Reservation ${reservationId} status updated to cancelled`);

    const history = await History.findOne({ reservation: reservation._id });
    if (history) {
      history.status = "cancelled";
      await history.save();
      console.log(
        `History for reservation ${reservationId} updated to cancelled`
      );
    }

    if (reservation.collection && reservation.status === "confirmed") {
      const collection = await Collection.findById(reservation.collection);
      if (collection) {
        collection.maxCollection += 1;
        await collection.save();
        console.log(`Collection ${collection._id} maxCollection incremented`);
      }
    }

    if (reservation.usedFreeCollecte) {
      const user = await JWTUser.findById(userId);
      user.freeCollectes += 1;
      await user.save();
      console.log(`User ${userId} freeCollectes incremented`);
    }

    const user = await JWTUser.findById(userId);
    await sendEmail(
      user.email,
      "Réservation annulée",
      `Votre réservation pour ${reservation.collection.title} le ${moment(
        reservation.collection.date
      ).format("DD/MM/YYYY")} à ${
        reservation.collection.time
      } a été annulée. Type de collecte: ${reservation.collectionType}${
        reservation.collectionTypeOther
          ? `: ${reservation.collectionTypeOther}`
          : ""
      }. Volume estimé: ${reservation.estimatedVolume}${
        reservation.estimatedVolumeOther
          ? `: ${reservation.estimatedVolumeOther}`
          : ""
      }. Paiement: ${
        reservation.usedFreeCollecte ? "Collecte gratuite remboursée" : "Annulé"
      }`
    );
    console.log(`Cancellation email sent to ${user.email}`);

    res.status(200).json({ msg: "Reservation cancelled" });
  } catch (err) {
    console.error("Error cancelling reservation:", err);
    res.status(500).send("Server error");
  }
};

exports.updateUserInfo = async (req, res) => {
  const userId = req.params.userId;
  const authUserId = req.user.id;
  const { name, email, number1, number2, location, latitude, longitude } =
    req.body;
  const profileImage = req.file;

  if (!userId || !mongoose.isValidObjectId(userId)) {
    return res.status(400).json({ msg: "Invalid or missing user ID" });
  }

  if (userId !== authUserId) {
    return res.status(403).json({ msg: "Unauthorized to update this profile" });
  }

  if (!name || !email || !number1 || !location) {
    return res.status(400).json({
      msg: "Veuillez renseigner tous les champs requis: nom, email, numéro 1, localisation",
    });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({ msg: "Email invalide" });
  }

  if (!/^\d{8}$/.test(number1) || (number2 && !/^\d{8}$/.test(number2))) {
    return res
      .status(400)
      .json({ msg: "Chaque numéro doit comporter 8 chiffres" });
  }

  // Validate latitude and longitude if provided
  if ((latitude && !longitude) || (!latitude && longitude)) {
    return res.status(400).json({
      msg: "Both latitude and longitude must be provided if one is included",
    });
  }
  if (
    latitude &&
    longitude &&
    (isNaN(parseFloat(latitude)) || isNaN(parseFloat(longitude)))
  ) {
    return res
      .status(400)
      .json({ msg: "Invalid latitude or longitude format" });
  }

  try {
    const user = await JWTUser.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "Utilisateur non trouvé" });
    }

    if (email !== user.email) {
      const emailUser = await JWTUser.findOne({ email });
      if (emailUser) {
        return res.status(400).json({ msg: `Email '${email}' déjà utilisé` });
      }
    }

    const numbers = [number1];
    if (number2 && number2 !== number1) numbers.push(number2);
    const numberUser = await JWTUser.findOne({
      _id: { $ne: userId },
      number: { $in: numbers },
    });
    if (numberUser) {
      return res.status(400).json({
        msg: `Numéro '${numberUser.number.find((n) =>
          numbers.includes(n)
        )}' déjà utilisé`,
      });
    }

    if (profileImage) {
      if (user.profileImage) {
        const oldImagePath = path.join(__dirname, "..", user.profileImage);
        if (fs.existsSync(oldImagePath)) {
          try {
            fs.unlinkSync(oldImagePath);
          } catch (err) {
            console.error("Error deleting old image:", err.message);
          }
        }
      }
      user.profileImage = `/Uploads/${profileImage.filename}`;
    }

    user.name = name;
    user.email = email;
    user.number = numbers;
    user.location = location;
    if (latitude && longitude) {
      user.latitude = latitude;
      user.longitude = longitude;
    }

    await user.save();
    res
      .status(200)
      .json({ msg: "Informations mises à jour avec succès", user });
  } catch (err) {
    console.error("Error updating user info:", err.message);
    res.status(500).json({ msg: "Erreur serveur", error: err.message });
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

exports.getActions = async (req, res) => {
  try {
    const currentDate = new Date();
    const actions = await Action.find({
      status: "active",
      deadline: { $gte: currentDate },
    });
    const formattedActions = actions.map((action) => ({
      ...action._doc,
      deadline: moment(action.deadline).format("YYYY-MM-DD"),
    }));
    res.status(200).json({ actions: formattedActions });
  } catch (err) {
    console.error("Error fetching actions:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.donateToAction = async (req, res) => {
  const { id: actionId } = req.params;
  const { points } = req.body;
  const userId = req.user.id;

  try {
    if (!points || isNaN(points) || parseInt(points) <= 0) {
      return res
        .status(400)
        .json({ message: "Points must be a positive number" });
    }

    const action = await Action.findById(actionId);
    if (!action) {
      return res.status(404).json({ message: "Action not found" });
    }

    if (action.status !== "active") {
      return res
        .status(400)
        .json({ message: "Cannot donate to a non-active action" });
    }

    const user = await JWTUser.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.points < parseInt(points)) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    action.currentPoints += parseInt(points);
    action.donations.push({
      user: userId,
      points: parseInt(points),
    });

    if (
      action.status === "active" &&
      action.currentPoints >= action.targetPoints
    ) {
      action.status = "completed";
    }

    user.points -= parseInt(points);

    await Promise.all([action.save(), user.save()]);

    await sendEmail(
      user.email,
      "Donation Confirmée",
      `Merci ${
        user.name || ""
      } ! Votre don de ${points} points pour l'action "${
        action.title
      }" a été confirmé.`
    );

    res.status(200).json({ message: "Donation successful", action });
  } catch (err) {
    console.error("Error donating to action:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
