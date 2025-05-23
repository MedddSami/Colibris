const JWTUser = require("../models/jwtUser");
const OAuthUser = require("../models/oauthUser");
const Collection = require("../models/collection");
const Reservation = require("../models/reservation");
const sendEmail = require("../utils/sendEmail");
const Notification = require("../models/notification");
const dotenv = require("dotenv");
const moment = require("moment");
const jwtUser = require("../models/jwtUser");
const History = require("../models/History");

dotenv.config();

// get users by role
exports.getUsersByRole = async (req, res) => {
  try {
    const { role } = req.query;

    if (!role) {
      return res.status(400).json({ message: "Role is required" });
    }

    // Fetch users based on the provided role
    const users = await JWTUser.find({ role: role });

    if (users.length === 0) {
      return res
        .status(404)
        .json({ message: "No users found with the provided role" });
    }

    // Respond with the retrieved users
    res.status(200).json({ users });
  } catch (err) {
    console.error("Error fetching users by status:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAvailableCollections = async (req, res) => {
  const currentDate = new Date();
  const futureDate = new Date();
  futureDate.setDate(currentDate.getDate() + 14);

  try {
    const collections = await Collection.find({
      date: { $gte: currentDate, $lte: futureDate },
    });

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

// Accept or refuse an "entreprise" registration
exports.acceptOrRefuseEntreprise = async (req, res) => {
  try {
    const { status, email } = req.body;

    // Validate input
    if (!status || !email) {
      return res
        .status(400)
        .json({ message: "Status and email are required." });
    }

    // Find the entreprise by email
    const entreprise = await jwtUser.findOne({ email, role: "entreprise" });

    if (!entreprise) {
      return res.status(404).json({ message: "Entreprise not found." });
    }

    // Update the status in the database
    entreprise.status = status;
    await entreprise.save(); // Save the updated status

    if (status === "accepted") {
      // Send email with registration link
      const RegistrationUrl = process.env.RegistrationUrl;
      const subject = "Registration Accepted";
      const message = `Dear ${email},\n\n Congratulations! Your registration has been accepted. Please use the following link to log in: ${RegistrationUrl}`;
      sendEmail(email, subject, message);

      return res.status(200).json({
        message:
          "Entreprise registration accepted, status updated, and email sent.",
      });
    } else if (status === "refused") {
      // Send refusal email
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
  const { title, date, time, location, maxCollection } = req.body;

  if (!title || !date || !time || !location || !maxCollection) {
    return res.status(400).json({ msg: "Veuillez renseigner tous les champs" });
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
      location,
      maxCollection,
    });

    await newCollection.save();
    res.json(newCollection);
  } catch (err) {
    console.error("Error setting collection:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

// Get users reservations for a specific collection date
exports.getUsersByReservationDate = async (req, res) => {
  const { date } = req.body;
  try {
    // Get reservations for the specific date
    const reservations = await Reservation.find({ "collection.date": date })
      .populate("user")
      .populate("collection");

    if (!reservations.length) {
      return res
        .status(404)
        .json({ msg: "No users found for the specified date" });
    }

    res.json(reservations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await jwtUser
      .find({
        $or: [
          { role: "particulier" },
          { role: "entreprise", status: "accepted" },
        ],
      })
      .select("-password");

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
    const users = await jwtUser
      .find({ role: "entreprise", status: "pending" })
      .select("-password");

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
              newCollection.time
            }.\n` +
            `Please login to accept or decline this new option.`
        );
        break;

      default:
        return res.status(400).json({ msg: "Invalid action" });
    }

    // Save reservation to history
    const history = new History({
      user: reservation.user._id,
      reservation: reservation._id, // Updated to use 'reservation' field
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

// Mark a reservation as paid (admin only)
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

    // Optional: send a confirmation email to the user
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
  const { location, date, time, maxCollection, title } = req.body;

  try {
    const collection = await Collection.findById(id);
    if (!collection) {
      return res.status(404).json({ msg: "Collection not found" });
    }

    collection.title = title || collection.title;
    collection.location = location || collection.location;
    collection.date = date
      ? moment(date, "DD/MM/YYYY").toDate()
      : collection.date;
    collection.time = time || collection.time;
    collection.maxCollection = maxCollection || collection.maxCollection;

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

    await collection.remove();
    res.json({ msg: "Collection deleted" });
  } catch (err) {
    console.error("Error deleting collection:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};
