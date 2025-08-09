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
      const subject = "Registration Accepted";
      const message = `Dear ${email},\n\n Congratulations! Your registration has been accepted. Please use the following link to log in: ${RegistrationUrl}`;
      sendEmail(email, subject, message);

      return res.status(200).json({
        message:
          "Entreprise registration accepted, status updated, and email sent.",
      });
    } else if (status === "refused") {
      const subject = "Registration Refused";
      const message = `Dear ${email},\n\n We regret to inform you that your registration has been refused. Please contact support for further details.`;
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

    res.json(users);
  } catch (err) {
    console.error(err.message);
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
  const { action, suggestedCollectionId } = req.body;

  try {
    const reservation = await Reservation.findById(reservationId).populate(
      "user collection"
    );
    if (!reservation) {
      return res.status(404).json({ msg: "Reservation not found" });
    }

    if (reservation.status !== "pending") {
      console.log("Reservation status:", reservation.status);
      return res
        .status(400)
        .json({ msg: "Only pending reservations can be processed" });
    }

    const userEmail = reservation.user.email;
    let historyStatus;

    switch (action) {
      case "accept":
        reservation.status = "confirmed";
        await reservation.save();

        const now = new Date();
        historyStatus = reservation.collection.date > now ? "incoming" : "done";

        sendEmail(
          userEmail,
          "Reservation Confirmed",
          `Hello ${
            reservation.user.name || ""
          }, your reservation for collection "${
            reservation.collection.title
          }" has been accepted.`
        );
        break;

      case "refuse":
        reservation.status = "cancelled";
        await reservation.save();

        historyStatus = "cancelled";

        sendEmail(
          userEmail,
          "Reservation Refused",
          `Hello ${
            reservation.user.name || ""
          }, your reservation for collection "${
            reservation.collection.title
          }" has been refused.`
        );
        break;

      case "suggest":
        const newCollection = await Collection.findById(suggestedCollectionId);
        if (!newCollection) {
          return res
            .status(404)
            .json({ msg: "Suggested collection not found" });
        }

        reservation.status = "reported";
        reservation.suggestedCollection = newCollection._id;
        await reservation.save();

        historyStatus = "reported";

        sendEmail(
          userEmail,
          "Alternative Collection Suggested",
          `Hello ${reservation.user.name || ""}, your reservation for "${
            reservation.collection.title
          }" was full.\n` +
            `An alternative collection has been suggested: "${
              newCollection.title
            }" on ${moment(newCollection.date).format("DD/MM/YYYY")} at ${
              newCollection.time[0]
            }.\n` +
            `Please login to accept or decline this new option.`
        );
        break;

      default:
        return res.status(400).json({ msg: "Invalid action" });
    }

    const history = new History({
      user: reservation.user._id,
      reservation: reservation._id,
      status: historyStatus,
    });
    await history.save();

    return res
      .status(200)
      .json({ msg: `Reservation ${action}ed successfully`, reservation });
  } catch (err) {
    console.error("Admin reservation decision error:", err);
    res.status(500).send("Server error");
  }
};

exports.getReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate("user")
      .populate("collection")
      .populate("suggestedCollection");
    res.json({ reservations });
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
      "Payment Confirmed",
      `Hello ${
        reservation.user.name || ""
      }, your payment for the reservation of collection "${
        reservation.collection.title
      }" has been confirmed.`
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
