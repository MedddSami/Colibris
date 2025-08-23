const JWTUser = require("../models/jwtUser");
const OAuthUser = require("../models/oauthUser");
const Collection = require("../models/collection");
const Reservation = require("../models/reservation");
const sendEmail = require("../utils/sendEmail");
const Notification = require("../models/notification");
const moment = require("moment");
const History = require("../models/History");
require("dotenv").config();
const Action = require("../models/action");
const Chiffre = require("../models/Chiffre");
const BadgeCriteria = require("../models/BadgeCriteria");

const BASE_URL = process.env.BASE_URL || "http://localhost:5001";

exports.getChiffres = async (req, res) => {
  try {
    const chiffres = await Chiffre.find().sort({ id: 1 });
    res.status(200).json({ chiffres });
  } catch (err) {
    console.error("Error fetching chiffres:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update a chiffre
exports.updateChiffre = async (req, res) => {
  const { id } = req.params;
  const { valeur, label, numericValue, suffix } = req.body;

  try {
    const chiffre = await Chiffre.findOne({ id });
    if (!chiffre) {
      return res.status(404).json({ message: "Chiffre not found" });
    }

    if (!numericValue || isNaN(numericValue) || numericValue < 0) {
      return res
        .status(400)
        .json({ message: "Numeric value must be a positive number" });
    }

    if (!label) {
      return res.status(400).json({ message: "Label is required" });
    }

    chiffre.valeur = valeur || chiffre.valeur;
    chiffre.label = label;
    chiffre.numericValue = parseInt(numericValue);
    chiffre.suffix = suffix || "";

    await chiffre.save();
    res.status(200).json({ chiffre });
  } catch (err) {
    console.error("Error updating chiffre:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Initialize default chiffres (optional, for first-time setup)
exports.initializeChiffres = async () => {
  try {
    const count = await Chiffre.countDocuments();
    if (count === 0) {
      const defaultChiffres = [
        {
          id: 1,
          valeur: "21,000",
          label: "Pickups",
          iconName: "pickups.png",
          numericValue: 21000,
          suffix: "",
        },
        {
          id: 2,
          valeur: "380 T",
          label: "Quantités",
          iconName: "qtés.png",
          numericValue: 380,
          suffix: " T",
        },
        {
          id: 3,
          valeur: "3,000",
          label: "Ménages",
          iconName: "ménages.png",
          numericValue: 3000,
          suffix: "",
        },
        {
          id: 4,
          valeur: "34",
          label: "Entreprises",
          iconName: "entreprises.png",
          numericValue: 34,
          suffix: "",
        },
        {
          id: 5,
          valeur: "70%",
          label: "Taux de recyclage",
          iconName: "taux.png",
          numericValue: 70,
          suffix: "%",
        },
      ];
      await Chiffre.insertMany(defaultChiffres);
      console.log("Default chiffres initialized");
    }
  } catch (err) {
    console.error("Error initializing chiffres:", err);
  }
};
// get users by role
exports.getUsersByRole = async (req, res) => {
  try {
    const { role } = req.query;

    if (!role) {
      return res.status(400).json({ message: "Role is required" });
    }

    const users = await JWTUser.find({ role: role });

    if (users.length === 0) {
      return res
        .status(404)
        .json({ message: "No users found with the provided role" });
    }

    res.status(200).json({ users });
  } catch (err) {
    console.error("Error fetching users by status:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAvailableCollections = async (req, res) => {
  try {
    const collections = await Collection.find({});

    const formattedCollections = collections.map((collection) => ({
      ...collection._doc,
      date: moment(collection.date).format("DD/MM/YYYY"),
    }));

    res.json(formattedCollections);
  } catch (err) {
    console.error("Error fetching collections:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.acceptOrRefuseEntreprise = async (req, res) => {
  try {
    const { status, email } = req.body;

    if (!status || !email) {
      return res
        .status(400)
        .json({ message: "Status and email are required." });
    }

    const entreprise = await JWTUser.findOne({ email, role: "entreprise" });

    if (!entreprise) {
      return res.status(404).json({ message: "Entreprise not found." });
    }

    entreprise.status = status;
    await entreprise.save();

    if (status === "accepted") {
      const RegistrationUrl = process.env.RegistrationUrl;
      const subject = "Inscription acceptée";
      const message = `Mr/Mme ${email},\n\n Félicitations! Votre inscription a été acceptée. Utiliser ce lien pour vous connecter: ${RegistrationUrl}`;
      sendEmail(email, subject, message);

      return res.status(200).json({
        message:
          "Entreprise registration accepted, status updated, and email sent.",
      });
    } else if (status === "refused") {
      const subject = "Inscription refusée";
      const message = `Mr/Mme ${email},\n\n Votre demande a été refusée. Contactez-nous pour plus d'informations.`;
      sendEmail(email, subject, message);

      return res.status(200).json({
        message:
          "Entreprise registration refused, status updated, and email sent.",
      });
    } else {
      return res
        .status(400)
        .json({ message: "Invalid status. Must be 'accepted' or 'refused'." });
    }
  } catch (err) {
    console.error("Error processing entreprise registration:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.setCollectionDates = async (req, res) => {
  const { title, date, time, maxCollection, prix } = req.body;

  if (!title || !date || !time || !maxCollection || !prix) {
    return res.status(400).json({ msg: "Veuillez renseigner tous les champs" });
  }

  if (
    !Array.isArray(time) ||
    time.length !== 2 ||
    !time.every((t) => /^\d{1,2}h-\d{1,2}h$/.test(t))
  ) {
    return res
      .status(400)
      .json({ msg: "Deux intervalles horaires au format 'Xh-Yh' sont requis" });
  }

  if (isNaN(prix) || parseFloat(prix) <= 0) {
    return res.status(400).json({ msg: "Le prix doit être un nombre positif" });
  }

  try {
    const parsedDate = moment(date, "DD/MM/YYYY").toDate();
    if (!moment(parsedDate).isValid()) {
      return res.status(400).json({ msg: "Date invalide" });
    }
    const newCollection = new Collection({
      title,
      date: parsedDate,
      time,
      maxCollection,
      prix: parseFloat(prix),
    });

    await newCollection.save();
    res.json(newCollection);
  } catch (err) {
    console.error("Error setting collection:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.getUsersByReservationDate = async (req, res) => {
  const { date } = req.query;
  console.log("Route /reservations-by-date hit with date:", date);
  try {
    if (!date) {
      return res.status(400).json({ msg: "Date parameter is required" });
    }

    const parsedDate = moment(date, "YYYY-MM-DD").startOf("day").toDate();
    const parsedDateEnd = moment(date, "YYYY-MM-DD").endOf("day").toDate();

    console.log("Querying with parsedDate:", parsedDate, "to", parsedDateEnd);

    // Verify if collections exist for the given date
    const collections = await Collection.find({
      date: { $gte: parsedDate, $lte: parsedDateEnd },
    });
    console.log(
      "Found collections:",
      collections.length,
      collections.map((c) => ({ _id: c._id, date: c.date }))
    );

    if (!collections.length) {
      return res
        .status(404)
        .json({ msg: "No collections found for the specified date" });
    }

    const collectionIds = collections.map((c) => c._id);

    const reservations = await Reservation.find({
      status: "confirmed",
      tempLocation: { $ne: null },
      collection: { $in: collectionIds },
    })
      .populate("user", "name email number location")
      .populate({
        path: "collection",
        select: "title date time maxCollection prix",
      });

    console.log(
      "Found reservations:",
      reservations.length,
      reservations.map((r) => ({
        _id: r._id,
        collectionId: r.collection?._id,
        collectionDate: r.collection?.date,
        status: r.status,
        tempLocation: r.tempLocation,
        user: r.user ? { name: r.user.name, email: r.user.email } : null,
      }))
    );

    if (!reservations.length) {
      return res.status(404).json({
        msg: "No confirmed reservations with locations found for the specified date",
      });
    }

    const formattedReservations = reservations.map((res) => ({
      _id: res._id,
      userName: res.user?.name || "N/A",
      userEmail: res.user?.email || "N/A",
      userPhone: res.user?.number || "N/A",
      userLocation: res.tempLocation || res.user?.location || "N/A",
      status: res.status,
      collectionTitle: res.collection?.title || "N/A",
      collectionDate: res.collection?.date
        ? moment(res.collection.date).format("DD/MM/YYYY")
        : "N/A",
      collectionTime: res.collection?.time?.[0] || "N/A",
    }));

    res.json({ reservations: formattedReservations });
  } catch (err) {
    console.error("Error fetching reservations by date:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await JWTUser.find({
      $or: [
        { role: "particulier" },
        { role: "entreprise", status: "accepted" },
      ],
    }).select("-password");

    if (!users.length) {
      return res.status(404).json({ msg: "No users found" });
    }

    // Transform profileImage URLs
    const formattedUsers = users.map((user) => {
      let profileImage = user.profileImage;

      // Only modify the URL if profileImage exists
      if (profileImage) {
        // Remove leading slashes
        profileImage = profileImage.replace(/^\/+/, "");

        // Check if the URL is already absolute
        if (!profileImage.startsWith("http")) {
          profileImage = `${BASE_URL}/${profileImage}`;
        }
      }

      return {
        ...user._doc,
        profileImage: profileImage || "",
      };
    });

    res.json(formattedUsers);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).send("Server error");
  }
};

exports.getEnterprises = async (req, res) => {
  try {
    const users = await JWTUser.find({
      role: "entreprise",
      status: "pending",
    }).select("-password");

    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.handleReservationDecision = async (req, res) => {
  const { id: reservationId } = req.params;
  const { action, selectedTime } = req.body;

  try {
    const reservation = await Reservation.findById(reservationId)
      .populate("user")
      .populate("collection")
      .populate("suggestedCollection");

    if (!reservation) {
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (!["pending", "reported"].includes(reservation.status)) {
      return res.status(400).json({
        msg: "Only pending or reported reservations can be processed",
      });
    }

    let historyStatus;
    const userEmail = reservation.user.email;

    switch (action) {
      case "accept":
        if (reservation.status === "reported") {
          // Handle accepting a reported reservation
          if (!reservation.suggestedCollection) {
            return res
              .status(400)
              .json({ msg: "No suggested collection found" });
          }

          // Update collection counts
          if (reservation.collection) {
            reservation.collection.maxCollection += 1;
            await reservation.collection.save();
          }

          reservation.collection = reservation.suggestedCollection;
          reservation.suggestedCollection = null;
          reservation.selectedTime =
            selectedTime || reservation.collection.time[0];
        }

        reservation.status = "confirmed";
        historyStatus =
          new Date() > new Date(reservation.collection.date)
            ? "done"
            : "incoming";

        await sendEmail(
          userEmail,
          "Réservation confirmée",
          `Votre réservation pour ${reservation.collection.title} le ${moment(
            reservation.collection.date
          ).format("DD/MM/YYYY")} à ${
            reservation.selectedTime
          } a été confirmée.`
        );
        break;

      case "refuse":
        if (reservation.status === "reported") {
          // Reset back to original collection for reported reservations
          reservation.suggestedCollection = null;
          reservation.status = "pending";
          historyStatus = "incoming";
        } else {
          reservation.status = "cancelled";
          historyStatus = "cancelled";

          // Increment maxCollection if refusing a pending reservation
          if (reservation.collection) {
            reservation.collection.maxCollection += 1;
            await reservation.collection.save();
          }
        }

        await sendEmail(
          userEmail,
          "Réservation refusée",
          `Votre réservation pour ${reservation.collection.title} le ${moment(
            reservation.collection.date
          ).format("DD/MM/YYYY")} a été refusée.`
        );
        break;

      default:
        return res.status(400).json({ msg: "Invalid action" });
    }

    await reservation.save();

    // Update history
    const history = await History.findOne({ reservation: reservationId });
    if (history) {
      history.status = historyStatus;
      await history.save();
    }

    return res.status(200).json({
      msg: `Reservation ${action}ed successfully`,
      reservation,
    });
  } catch (err) {
    console.error("Admin reservation decision error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

// adminController.js
exports.handleReportedReservation = async (req, res) => {
  const { id: reservationId } = req.params;
  const { decision } = req.body; // 'accept' or 'refuse'

  try {
    // Validate decision
    if (!["accept", "refuse"].includes(decision)) {
      console.log(`Invalid decision: ${decision}`);
      return res
        .status(400)
        .json({ msg: "Invalid decision. Must be 'accept' or 'refuse'." });
    }

    // Find the reservation with populated user and collection data
    const reservation = await Reservation.findById(reservationId)
      .populate("user", "name email")
      .populate("collection", "title date time")
      .populate("suggestedCollection", "title date time");

    if (!reservation) {
      console.log(`Reservation ${reservationId} not found`);
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.status !== "reported") {
      console.log(
        `Reservation ${reservationId} is not in reported status: ${reservation.status}`
      );
      return res
        .status(400)
        .json({ msg: "Reservation is not in reported status" });
    }

    if (!reservation.suggestedCollection) {
      console.log(`No suggested collection for reservation ${reservationId}`);
      return res.status(400).json({ msg: "No suggested collection found" });
    }

    // Handle the decision
    if (decision === "accept") {
      // Update collection to suggested collection
      reservation.collection = reservation.suggestedCollection;
      reservation.suggestedCollection = null;
      reservation.status = "confirmed";
      reservation.selectedTime =
        reservation.selectedTime || reservation.collection.time[0];

      // Update maxCollection for the new collection
      const collection = await Collection.findById(reservation.collection);
      if (collection) {
        if (collection.maxCollection <= 0) {
          console.log(`Collection ${collection._id} is full`);
          return res.status(400).json({ msg: "Selected collection is full" });
        }
        collection.maxCollection -= 1;
        await collection.save();
        console.log(`Collection ${collection._id} maxCollection decremented`);
      }

      // If the original collection was confirmed, increment its maxCollection
      const originalCollection = await Collection.findById(
        reservation.collection
      );
      if (originalCollection && reservation.status === "confirmed") {
        originalCollection.maxCollection += 1;
        await originalCollection.save();
        console.log(
          `Original collection ${originalCollection._id} maxCollection incremented`
        );
      }
    } else {
      // Refuse: clear suggested collection and revert to confirmed
      reservation.suggestedCollection = null;
      reservation.status = "confirmed";
    }

    await reservation.save();
    console.log(
      `Reservation ${reservationId} updated to status: ${reservation.status}`
    );

    // Update history status
    const history = await History.findOne({ reservation: reservationId });
    if (history) {
      history.status = decision === "accept" ? "confirmed" : "confirmed";
      await history.save();
      console.log(
        `History for reservation ${reservationId} updated to status: ${history.status}`
      );
    }

    // Send email notification
    const emailSubject =
      decision === "accept"
        ? "Report de réservation accepté"
        : "Report de réservation refusé";
    const emailMessage =
      decision === "accept"
        ? `Votre demande de report pour la réservation "${
            reservation.collection.title
          }" a été acceptée. Nouvelle date: ${moment(
            reservation.collection.date
          ).format("DD/MM/YYYY")} à ${
            reservation.selectedTime
          }. Type de collecte: ${reservation.collectionType}${
            reservation.collectionTypeOther
              ? `: ${reservation.collectionTypeOther}`
              : ""
          }. Volume estimé: ${reservation.estimatedVolume}${
            reservation.estimatedVolumeOther
              ? `: ${reservation.estimatedVolumeOther}`
              : ""
          }.`
        : `Votre demande de report pour la réservation "${
            reservation.collection.title
          }" a été refusée. La réservation reste planifiée pour le ${moment(
            reservation.collection.date
          ).format("DD/MM/YYYY")} à ${
            reservation.selectedTime
          }. Type de collecte: ${reservation.collectionType}${
            reservation.collectionTypeOther
              ? `: ${reservation.collectionTypeOther}`
              : ""
          }. Volume estimé: ${reservation.estimatedVolume}${
            reservation.estimatedVolumeOther
              ? `: ${reservation.estimatedVolumeOther}`
              : ""
          }.`;

    await sendEmail(reservation.user.email, emailSubject, emailMessage);
    console.log(`Email sent to ${reservation.user.email}: ${emailSubject}`);

    res
      .status(200)
      .json({ msg: `Reservation ${decision}ed successfully`, reservation });
  } catch (err) {
    console.error(`Error handling reported reservation ${reservationId}:`, err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.adminRespondToSuggestedCollection = async (req, res) => {
  const { id: reservationId } = req.params;
  const { decision, selectedTime } = req.body;
  const userId = req.user.id;

  try {
    // Check if the user is an admin
    const admin = await JWTUser.findById(userId);
    if (!admin || admin.role !== "admin") {
      console.log(
        `Unauthorized attempt by user ${userId} to respond to suggestion`
      );
      return res
        .status(403)
        .json({ msg: "Unauthorized: Admin access required" });
    }

    // Find the reservation and populate related data
    const reservation = await Reservation.findById(reservationId).populate(
      "collection suggestedCollection user"
    );

    if (!reservation) {
      console.log(`Reservation ${reservationId} not found`);
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.status !== "reported") {
      console.log(
        `Reservation ${reservationId} has no suggestion to respond to`
      );
      return res.status(400).json({ msg: "No suggestion to respond to" });
    }

    if (decision === "accept") {
      const newCollection = await Collection.findById(
        reservation.suggestedCollection
      );
      if (!newCollection) {
        console.log(
          `Suggested collection ${reservation.suggestedCollection} not found`
        );
        return res.status(404).json({ msg: "Suggested collection not found" });
      }

      // Validate required fields for the new collection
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
        console.log(
          `No slots available in suggested collection ${reservation.suggestedCollection}`
        );
        return res
          .status(400)
          .json({ msg: "No slots available in the suggested collection" });
      }

      // Update reservation
      reservation.collection = reservation.suggestedCollection;
      reservation.status = "confirmed";
      reservation.suggestedCollection = null;

      // Update collection slot
      newCollection.maxCollection -= 1;
      await newCollection.save();

      // Update history
      const now = new Date();
      const history = await History.findOne({ reservation: reservation._id });
      if (history) {
        history.status = newCollection.date > now ? "incoming" : "done";
        await history.save();
        console.log(
          `History for reservation ${reservationId} updated to ${
            newCollection.date > now ? "incoming" : "done"
          }`
        );
      }

      // Notify user
      await sendEmail(
        reservation.user.email,
        "Réservation confirmée",
        `Votre réservation pour ${newCollection.title} le ${moment(
          newCollection.date
        ).format(
          "DD/MM/YYYY"
        )} à ${selectedTime} a été confirmée par l'administrateur. Type de collecte: ${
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
      console.log(`Confirmation email sent to ${reservation.user.email}`);
    } else if (decision === "refuse") {
      // Update reservation
      reservation.status = "pending";
      reservation.suggestedCollection = null;

      // Update history
      const history = await History.findOne({ reservation: reservation._id });
      if (history) {
        history.status = "incoming";
        await history.save();
        console.log(
          `History for reservation ${reservationId} updated to incoming`
        );
      }

      // Notify user
      await sendEmail(
        reservation.user.email,
        "Suggestion de date refusée",
        `L'administrateur a refusé votre suggestion de date pour la réservation. Type de collecte: ${
          reservation.collectionType
        }${
          reservation.collectionTypeOther
            ? `: ${reservation.collectionTypeOther}`
            : ""
        }. Volume estimé: ${reservation.estimatedVolume}${
          reservation.estimatedVolumeOther
            ? `: ${reservation.estimatedVolumeOther}`
            : ""
        }. Veuillez suggérer une autre date ou contacter l'administrateur.`
      );
      console.log(`Refusal email sent to ${reservation.user.email}`);
    } else {
      console.log(
        `Invalid decision ${decision} for reservation ${reservationId}`
      );
      return res.status(400).json({ msg: "Invalid decision" });
    }

    await reservation.save();
    console.log(
      `Reservation ${reservationId} updated: suggestion ${decision}ed`
    );

    return res
      .status(200)
      .json({ msg: `Suggestion ${decision}ed`, reservation });
  } catch (err) {
    console.error("Error responding to suggestion:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.getReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate("user")
      .populate("collection")
      .populate("suggestedCollection");

    const formattedReservations = reservations.map((res) => {
      let displayDate, displayTime;

      if (res.status === "reported" && res.suggestedCollection) {
        displayDate = moment(res.suggestedCollection.date).format("DD/MM/YYYY");
        displayTime = res.selectedTime || res.suggestedCollection.time[0];
      } else {
        displayDate = moment(res.collection.date).format("DD/MM/YYYY");
        displayTime = res.selectedTime || res.collection.time[0];
      }

      return {
        _id: res._id,
        user: res.user,
        collection: res.collection,
        suggestedCollection: res.suggestedCollection,
        status: res.status,
        isPaid: res.isPaid,
        tempLocation: res.tempLocation,
        usedFreeCollecte: res.usedFreeCollecte,
        lat: res.lat,
        lng: res.lng,
        tempPhone: res.tempPhone,
        collectionType: res.collectionType,
        collectionTypeOther: res.collectionTypeOther,
        estimatedVolume: res.estimatedVolume,
        estimatedVolumeOther: res.estimatedVolumeOther,
        date: displayDate,
        time: displayTime,
        reservationDate: res.reservationDate,
      };
    });

    res.json({ reservations: formattedReservations });
  } catch (err) {
    console.error("Error fetching reservations:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate("user")
      .populate("collection")
      .populate("suggestedCollection")
      .exec();

    res.status(200).json({ reservations });
  } catch (err) {
    console.error("Error fetching reservations:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.markReservationAsPaid = async (req, res) => {
  const { id: reservationId } = req.params;

  try {
    const reservation = await Reservation.findById(reservationId).populate(
      "user collection"
    );

    if (!reservation) {
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.isPaid) {
      return res
        .status(400)
        .json({ msg: "Reservation is already marked as paid" });
    }

    reservation.isPaid = true;
    await reservation.save();

    sendEmail(
      reservation.user.email,
      "Paiement confirmé",
      `Mr/Mme ${
        reservation.user.name || ""
      }, votre paiement pour la résérvation "${
        reservation.collection.title
      }" a été confirmé`
    );

    return res.status(200).json({
      msg: "Reservation marked as paid successfully",
      reservation,
    });
  } catch (err) {
    console.error("Error marking reservation as paid:", err);
    res.status(500).send("Server error");
  }
};

exports.updateCollection = async (req, res) => {
  const { id } = req.params;
  const { title, date, time, maxCollection, prix } = req.body;

  try {
    const collection = await Collection.findById(id);
    if (!collection) {
      return res.status(404).json({ msg: "Collection not found" });
    }

    if (
      time &&
      (!Array.isArray(time) ||
        time.length !== 2 ||
        !time.every((t) => /^\d{1,2}h-\d{1,2}h$/.test(t)))
    ) {
      return res.status(400).json({
        msg: "Deux intervalles horaires au format 'Xh-Yh' sont requis",
      });
    }

    if (prix && (isNaN(prix) || parseFloat(prix) <= 0)) {
      return res
        .status(400)
        .json({ msg: "Le prix doit être un nombre positif" });
    }

    collection.title = title || collection.title;
    collection.date = date
      ? moment(date, "DD/MM/YYYY").toDate()
      : collection.date;
    collection.time = time || collection.time;
    collection.maxCollection = maxCollection || collection.maxCollection;
    collection.prix = prix ? parseFloat(prix) : collection.prix;

    await collection.save();
    res.json(collection);
  } catch (err) {
    console.error("Error updating collection:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.deleteCollection = async (req, res) => {
  const { id } = req.params;

  try {
    const collection = await Collection.findById(id);
    if (!collection) {
      return res.status(404).json({ msg: "Collection not found" });
    }

    await Collection.findByIdAndDelete(id); // Use findByIdAndDelete instead of remove
    res.json({ msg: "Collection deleted" });
  } catch (err) {
    console.error("Error deleting collection:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

exports.createAction = async (req, res) => {
  const { title, description, targetPoints, deadline } = req.body;

  try {
    if (!title || !description || !targetPoints || !deadline) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (isNaN(targetPoints) || parseInt(targetPoints) <= 0) {
      return res
        .status(400)
        .json({ message: "Target points must be a positive number" });
    }

    const parsedDeadline = moment(deadline, "YYYY-MM-DD").toDate();
    if (!moment(parsedDeadline).isValid()) {
      return res.status(400).json({ message: "Invalid deadline date" });
    }

    const newAction = new Action({
      title,
      description,
      targetPoints: parseInt(targetPoints),
      deadline: parsedDeadline,
      currentPoints: 0,
      status: "active",
    });

    await newAction.save();
    res.status(201).json({ action: newAction });
  } catch (err) {
    console.error("Error creating action:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getActions = async (req, res) => {
  try {
    const actions = await Action.find({});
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

exports.updateAction = async (req, res) => {
  const { id } = req.params;
  const { title, description, targetPoints, deadline, status } = req.body;

  try {
    const action = await Action.findById(id);
    if (!action) {
      return res.status(404).json({ message: "Action not found" });
    }

    if (targetPoints && (isNaN(targetPoints) || parseInt(targetPoints) <= 0)) {
      return res
        .status(400)
        .json({ message: "Target points must be a positive number" });
    }

    if (deadline) {
      const parsedDeadline = moment(deadline, "YYYY-MM-DD").toDate();
      if (!moment(parsedDeadline).isValid()) {
        return res.status(400).json({ message: "Invalid deadline date" });
      }
      action.deadline = parsedDeadline;
    }

    if (status && !["active", "completed", "expired"].includes(status)) {
      return res.status(400).json({
        message: "Invalid status. Must be 'active', 'completed', or 'expired'",
      });
    }

    action.title = title || action.title;
    action.description = description || action.description;
    action.targetPoints = targetPoints
      ? parseInt(targetPoints)
      : action.targetPoints;
    action.status = status || action.status;

    await action.save();
    res.status(200).json({ action });
  } catch (err) {
    console.error("Error updating action:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.deleteAction = async (req, res) => {
  const { id } = req.params;

  try {
    const action = await Action.findById(id);
    if (!action) {
      return res.status(404).json({ message: "Action not found" });
    }

    await Action.findByIdAndDelete(id); // Replaced action.remove() with findByIdAndDelete
    res.status(200).json({ message: "Action deleted" });
  } catch (err) {
    console.error("Error deleting action:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
exports.getBadgeCriteria = async (req, res) => {
  try {
    let criteria = await BadgeCriteria.findOne();
    if (!criteria) {
      criteria = new BadgeCriteria();
      await criteria.save();
    }
    res.status(200).json(criteria);
  } catch (err) {
    console.error("Error fetching badge criteria:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.updateBadgeCriteria = async (req, res) => {
  const {
    colibriBeeMax,
    colibriSaphirMin,
    colibriSaphirMax,
    colibriMalachiteMin,
  } = req.body;

  if (
    colibriBeeMax >= colibriSaphirMin ||
    colibriSaphirMax >= colibriMalachiteMin ||
    colibriSaphirMin > colibriSaphirMax ||
    [
      colibriBeeMax,
      colibriSaphirMin,
      colibriSaphirMax,
      colibriMalachiteMin,
    ].some((val) => isNaN(val) || val < 0)
  ) {
    return res.status(400).json({
      message:
        "Invalid points ranges. Ensure non-overlapping, ordered, and positive values.",
    });
  }

  try {
    let criteria = await BadgeCriteria.findOne();
    if (!criteria) {
      criteria = new BadgeCriteria();
    }
    criteria.colibriBeeMax = colibriBeeMax;
    criteria.colibriSaphirMin = colibriSaphirMin;
    criteria.colibriSaphirMax = colibriSaphirMax;
    criteria.colibriMalachiteMin = colibriMalachiteMin;
    await criteria.save();
    // Optionally, update all users' badges after criteria change
    const users = await JWTUser.find({});
    for (const user of users) {
      await exports.updateUserBadge(user._id);
    }
    res.status(200).json(criteria);
  } catch (err) {
    console.error("Error updating badge criteria:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Function to update user badge based on points
exports.updateUserBadge = async (userId) => {
  try {
    const user = await JWTUser.findById(userId);
    if (!user) return;

    const criteria = await BadgeCriteria.findOne();
    if (!criteria) return;

    let newBadge = "Colibri Bee";
    if (user.points >= criteria.colibriMalachiteMin) {
      newBadge = "Colibri Malachite";
    } else if (
      user.points >= criteria.colibriSaphirMin &&
      user.points <= criteria.colibriSaphirMax
    ) {
      newBadge = "Colibri Saphir";
    } else if (user.points <= criteria.colibriBeeMax) {
      newBadge = "Colibri Bee";
    }

    if (user.badge !== newBadge) {
      user.badge = newBadge;
      await user.save();
    }
  } catch (err) {
    console.error("Error updating user badge:", err);
  }
};
