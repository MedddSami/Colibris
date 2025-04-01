const JWTUser = require("../models/jwtUser");
const OAuthUser = require("../models/oauthUser");
const Collection = require("../models/collection");
const Reservation = require("../models/reservation");
const sendEmail = require("../utils/sendEmail");
const Notification = require("../models/notification");
const dotenv = require("dotenv");
const moment = require("moment");

dotenv.config();

// get users by role
exports.getUsersByRole = async (req, res) => {
  try {
    // Extract status from query parameters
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

exports.getAllAvailableCollections = async (req, res) => {
  try {
    const collections = await Collection.find(); // Fetch all collections

    // Convert MongoDB Date format to "DD/MM/YYYY"
    const formattedCollections = collections.map((collection) => ({
      ...collection._doc,
      date: moment(collection.date).format("DD/MM/YYYY"),
    }));

    console.log("Formatted collections:", formattedCollections);
    res.json(formattedCollections);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};
// get entreprise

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

    if (status === "accepted") {
      // Send email to the user with the connection link
      const RegistraionUrl = process.env.RegistrationUrl;
      console.log(RegistraionUrl);
      const subject = "Registration Accepted";
      const message = `Dear ${email},\n\n Congratulations! Your registration has been accepted. Please use the following link to log in: ${RegistraionUrl}`;
      sendEmail(email, subject, message);

      return res
        .status(200)
        .json({ message: "Entreprise registration accepted and email sent." });
    } else if (status === "refused") {
      // Send an email refusing their connection
      const subject = "Registration Refused";
      const message = `Dear ${email},\n\n We regret to inform you that your registration has been refused. Please contact support for further details.`;
      sendEmail(email, subject, message);
      return res
        .status(200)
        .json({ message: "Entreprise registration refused and email sent." });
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
  const { location, date, time } = req.body;

  // Validate the required fields
  if (!location || !date || !time) {
    return res
      .status(400)
      .json({ msg: "Location, date, time, and maxCollections are required." });
  }

  try {
    const newCollection = new Collection({
      location,
      date,
      time,
    });

    await newCollection.save();

    res.json(newCollection);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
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

exports.updateUserRequests = async (req, res) => {
  const { reservationId, status } = req.body;

  // Validate input
  if (!reservationId || !status) {
    return res
      .status(400)
      .json({ message: "Reservation ID and status are required" });
  }

  // Ensure the status is valid
  const validStatuses = ["pending", "confirmed", "cancelled"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  try {
    // Check if the reservation exists
    const reservation = await Reservation.findById(reservationId).populate(
      "user collection"
    );

    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }
    reservation.status = status;
    await reservation.save();

    if (status === "cancelled") {
      //send notification to the user to inform him that his reservation is cancelled
    }

    res
      .status(200)
      .json({ message: "Reservation updated successfully", reservation });
  } catch (error) {
    console.error("Error updating reservation:", error);
    res.status(500).json({ message: "Error updating reservation", error });
  }
};
