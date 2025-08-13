const express = require("express");
const router = express.Router();
const Pack = require("../models/Pack");
const JWTUser = require("./../models/jwtUser");
const History = require("./../models/History");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/authMiddleware");
const moment = require("moment");
const axios = require("axios");
const sendEmail = require("../utils/sendEmail");
const Reservation = require("../models/reservation");

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../Uploads/packs");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb("Error: Images only (jpeg, jpg, png)!");
  },
});

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied. Admin only." });
  }
};

// Get all packs
router.get("/", async (req, res) => {
  try {
    const packs = await Pack.find();
    res.json(packs);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching packs", error: error.message });
  }
});

// Get displayed packs (max 3)
router.get("/displayed", async (req, res) => {
  try {
    const packs = await Pack.find({ isDisplayed: true }).limit(3);
    res.json(packs);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching displayed packs",
      error: error.message,
    });
  }
});

// Create a pack (admin only)
router.post("/", auth, isAdmin, upload.single("photo"), async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      points,
      isDisplayed,
      period,
      collecteNumber,
    } = req.body;
    const pack = new Pack({
      name,
      description,
      price: Number(price),
      points: Number(points),
      photo: req.file ? `/Uploads/packs/${req.file.filename}` : "",
      isDisplayed: isDisplayed === "true",
      period: Number(period),
      collecteNumber: Number(collecteNumber),
    });
    await pack.save();

    // Ensure only 3 packs are displayed
    if (isDisplayed === "true") {
      const displayedPacks = await Pack.find({ isDisplayed: true });
      if (displayedPacks.length > 3) {
        const oldestPack = displayedPacks.sort(
          (a, b) => a.createdAt - b.createdAt
        )[0];
        await Pack.findByIdAndUpdate(oldestPack._id, { isDisplayed: false });
      }
    }

    res.status(201).json(pack);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating pack", error: error.message });
  }
});

// Update a pack (admin only)
router.put("/:id", auth, isAdmin, upload.single("photo"), async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      points,
      isDisplayed,
      period,
      collecteNumber,
    } = req.body;
    const updateData = {
      name,
      description,
      price: Number(price),
      points: Number(points),
      isDisplayed: isDisplayed === "true",
      period: Number(period),
      collecteNumber: Number(collecteNumber),
    };
    if (req.file) {
      updateData.photo = `/Uploads/packs/${req.file.filename}`;
    }
    const pack = await Pack.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    // Ensure only 3 packs are displayed
    if (isDisplayed === "true") {
      const displayedPacks = await Pack.find({ isDisplayed: true });
      if (displayedPacks.length > 3) {
        const oldestPack = displayedPacks.sort(
          (a, b) => a.createdAt - b.createdAt
        )[0];
        await Pack.findByIdAndUpdate(oldestPack._id, { isDisplayed: false });
      }
    }

    res.json(pack);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating pack", error: error.message });
  }
});

// Delete a pack (admin only)
router.delete("/:id", auth, isAdmin, async (req, res) => {
  try {
    await Pack.findByIdAndDelete(req.params.id);
    res.json({ message: "Pack deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting pack", error: error.message });
  }
});

// Purchase a pack
router.post("/purchase/:packId", auth, async (req, res) => {
  try {
    console.log(
      "Using updated packRoutes.js with deliveryOption handling - Version 2025-07-29"
    );
    const packId = req.params.packId;
    const { deliveryOption, deliveryDate, location } = req.body;

    console.log("Received payload:", {
      deliveryOption,
      deliveryDate,
      location,
    });

    if (!req.user) {
      console.error("req.user is undefined");
      return res.status(401).json({ message: "User not authenticated" });
    }
    const userId = req.user.id;

    const pack = await Pack.findById(packId);
    if (!pack) {
      console.error("Pack not found:", packId);
      return res.status(404).json({ message: "Pack not found" });
    }

    const user = await JWTUser.findById(userId);
    if (!user) {
      console.error("User not found:", userId);
      return res.status(404).json({ message: "User not found" });
    }

    // Explicitly validate deliveryOption
    const validDeliveryOptions = ["custom", "collection"];
    if (!deliveryOption || !validDeliveryOptions.includes(deliveryOption)) {
      console.error(`Invalid deliveryOption: ${deliveryOption}`);
      return res
        .status(400)
        .json({ message: `Invalid delivery option: ${deliveryOption}` });
    }

    // Validate delivery options
    if (deliveryOption === "custom" && !deliveryDate) {
      return res
        .status(400)
        .json({ message: "Delivery date is required for custom delivery" });
    }

    if (deliveryDate) {
      const parsedDate = moment(deliveryDate, "DD/MM/YYYY", true);
      if (!parsedDate.isValid()) {
        console.error(`Invalid deliveryDate format: ${deliveryDate}`);
        return res
          .status(400)
          .json({ message: "Invalid delivery date format. Use DD/MM/YYYY" });
      }

      const today = moment().startOf("day");
      console.log(
        "Parsed deliveryDate:",
        parsedDate.format("DD/MM/YYYY"),
        "Today:",
        today.format("DD/MM/YYYY")
      );
      if (parsedDate.isBefore(today)) {
        return res
          .status(400)
          .json({ message: "Delivery date cannot be in the past" });
      }
    }

    // Validate collection date only for custom delivery
    if (deliveryOption === "custom") {
      try {
        const response = await axios.get(
          "http://localhost:5001/available-collections",
          {
            headers: {
              Authorization: `Bearer ${
                req.headers.authorization.split(" ")[1]
              }`,
            },
          }
        );
        const collectionDates = response.data.map((col) =>
          moment(col.date, "DD/MM/YYYY").toDate()
        );
        const validCollectionDate = collectionDates.find((date) =>
          moment(date).isSame(moment(deliveryDate, "DD/MM/YYYY"), "day")
        );
        if (!validCollectionDate) {
          return res.status(400).json({ message: "Invalid collection date" });
        }
      } catch (error) {
        console.error("Error fetching available collections:", error.message);
        return res
          .status(500)
          .json({ message: "Error validating collection date" });
      }
    }
    // Skip collection validation for deliveryOption: "collection" as it's a confirmed reservation

    // Log the data being pushed
    const purchaseData = {
      packId,
      status: "pending",
      location: location || "none",
      deliveryOption,
      deliveryDate: deliveryDate
        ? moment(deliveryDate, "DD/MM/YYYY").toDate()
        : null,
    };
    console.log("Pushing to purchasedPacks:", purchaseData);

    user.purchasedPacks.push(purchaseData);

    await user.save();
    console.log(
      `Purchase request submitted for pack ${packId} by user ${userId}`
    );

    const admin = await JWTUser.findOne({ role: "admin" });
    if (admin) {
      await sendEmail(
        admin.email,
        "Nouvelle demande d'achat",
        `L'utilisateur ${
          user.name
        } a soumis une demande d'achat pour le pack "${
          pack.name
        }" avec livraison ${
          deliveryOption === "custom" ? "personnalisée" : "le ujour de collecte"
        }${deliveryDate ? ` le ${deliveryDate}` : "."}`
      );
    }

    res.json({ message: "Purchase request submitted" });
  } catch (error) {
    console.error("Error purchasing pack:", error.message, error.stack);
    res
      .status(500)
      .json({ message: "Error purchasing pack", error: error.message });
  }
});

// Grant access to a pack (admin only)
router.post(
  "/grant-access/:userId/:packId",
  auth,
  isAdmin,
  async (req, res) => {
    try {
      const { userId, packId } = req.params;
      const user = await JWTUser.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const pack = await Pack.findById(packId);
      if (!pack) {
        return res.status(404).json({ message: "Pack not found" });
      }
      const packIndex = user.purchasedPacks.findIndex(
        (p) => p.packId.toString() === packId && p.status === "pending"
      );
      if (packIndex === -1) {
        return res.status(404).json({ message: "Pending purchase not found" });
      }

      // Grant points and free collections
      user.points = (user.points || 0) + pack.points;
      user.freeCollectes = (user.freeCollectes || 0) + pack.collecteNumber;

      user.purchasedPacks[packIndex].status = "granted";
      user.purchasedPacks[packIndex].accessUntil = moment()
        .add(pack.period, "months")
        .toDate();
      await user.save();

      // Send email notification to user
      await sendEmail(
        user.email,
        "Pack Purchase Confirmed",
        `Hello ${user.name || ""}, your purchase of the "${
          pack.name
        }" pack has been confirmed. You have been granted ${
          pack.points
        } points and ${
          pack.collecteNumber
        } free collections, valid until ${moment(
          user.purchasedPacks[packIndex].accessUntil
        ).format("DD/MM/YYYY")}.`
      );

      res.json({ message: "Access granted" });
    } catch (error) {
      console.error("Error granting access:", error.message, error.stack);
      res
        .status(500)
        .json({ message: "Error granting access", error: error.message });
    }
  }
);

// Reject a pack purchase (admin only)
router.delete("/purchase/:userId/:packId", auth, isAdmin, async (req, res) => {
  try {
    const { userId, packId } = req.params;
    const user = await JWTUser.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const pack = await Pack.findById(packId);
    if (!pack) {
      return res.status(404).json({ message: "Pack not found" });
    }
    const packIndex = user.purchasedPacks.findIndex(
      (p) => p.packId.toString() === packId && p.status === "pending"
    );
    if (packIndex === -1) {
      return res.status(404).json({ message: "Pending purchase not found" });
    }
    user.purchasedPacks.splice(packIndex, 1);
    await user.save();

    // Send email notification to user
    await sendEmail(
      user.email,
      "Pack Purchase Refused",
      `Hello ${user.name || ""}, your purchase request for the "${
        pack.name
      }" pack has been refused. Please contact support for further details.`
    );

    res.json({ message: "Purchase request rejected" });
  } catch (error) {
    console.error("Error rejecting purchase:", error.message, error.stack);
    res
      .status(500)
      .json({ message: "Error rejecting purchase", error: error.message });
  }
});

// Check shop access
router.get("/check-access", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await JWTUser.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const now = new Date();

    // Check purchased packs
    const hasValidPack = user.purchasedPacks.some(
      (p) => p.status === "granted" && p.accessUntil && p.accessUntil > now
    );

    if (hasValidPack) {
      return res.json({ canAccessShop: true });
    }

    // Check history for recent collections
    const reservations = await Reservation.find({ user: userId })
      .populate("collection")
      .sort({ reservationDate: -1 })
      .limit(1);

    if (reservations.length > 0) {
      const latestReservationDate = reservations[0].reservationDate;
      const accessUntil = moment(latestReservationDate)
        .add(2, "months")
        .toDate();
      if (accessUntil > now) {
        return res.json({ canAccessShop: true });
      }
    }

    return res.json({ canAccessShop: false });
  } catch (error) {
    console.error("Error checking shop access:", error.message, error.stack);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get users with pending pack purchases (admin only)
router.get("/pending-purchases", auth, isAdmin, async (req, res) => {
  try {
    const users = await JWTUser.find({
      "purchasedPacks.status": "pending",
    }).populate("purchasedPacks.packId");
    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching pending purchases",
      error: error.message,
    });
  }
});

// Get user's purchased packs
router.get("/purchased-packs", auth, async (req, res) => {
  try {
    const user = await JWTUser.findById(req.user.id)
      .select("purchasedPacks")
      .populate("purchasedPacks.packId", "name price points collecteNumber");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching purchased packs:", error.message);
    res.status(500).json({
      message: "Error fetching purchased packs",
      error: error.message,
    });
  }
});

module.exports = router;
