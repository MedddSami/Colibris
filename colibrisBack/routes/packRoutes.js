/*const express = require("express");
const router = express.Router();
const Pack = require("../models/Pack");
const JWTUser = require("./../models/jwtUser");
const History = require("./../models/History");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/authMiddleware");
const authMiddleware = require("../middleware/authMiddleware");
const moment = require("moment");

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../uploads/packs");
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
router.post("/", auth, upload.single("photo"), async (req, res) => {
  try {
    const { name, description, price, points, isDisplayed } = req.body;
    const pack = new Pack({
      name,
      description,
      price: Number(price),
      points: Number(points),
      photo: req.file ? `/uploads/packs/${req.file.filename}` : "",
      isDisplayed: isDisplayed === "true",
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
router.put("/:id", auth, upload.single("photo"), async (req, res) => {
  try {
    const { name, description, price, points, isDisplayed } = req.body;
    const updateData = {
      name,
      description,
      price: Number(price),
      points: Number(points),
      isDisplayed: isDisplayed === "true",
    };
    if (req.file) {
      updateData.photo = `/uploads/packs/${req.file.filename}`;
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
router.delete("/:id", auth, async (req, res) => {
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
    const packId = req.params.packId;
    if (!req.user) {
      console.error("req.user is undefined");
      return res.status(401).json({ message: "User not authenticated" });
    }
    const userId = req.user.id;

    console.log(`Attempting to purchase pack ${packId} for user ${userId}`);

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

    // Check if pack is already purchased
    const alreadyPurchased = user.purchasedPacks.some(
      (p) => p.packId.toString() === packId
    );
    if (alreadyPurchased) {
      console.error("Pack already purchased:", packId);
      return res.status(400).json({ message: "Pack already purchased" });
    }

    user.purchasedPacks.push({
      packId,
      status: "pending",
      location: req.body.location || "none",
    });

    await user.save();
    console.log(
      `Purchase request submitted for pack ${packId} by user ${userId}`
    );
    res.json({ message: "Purchase request submitted" });
  } catch (error) {
    console.error("Error purchasing pack:", error.message, error.stack);
    res
      .status(500)
      .json({ message: "Error purchasing pack", error: error.message });
  }
});

// Grant access to a pack (admin only)
router.post("/grant-access/:userId/:packId", auth, async (req, res) => {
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
    user.purchasedPacks[packIndex].status = "granted";
    user.purchasedPacks[packIndex].accessUntil = moment()
      .add(pack.period, "months")
      .toDate();
    await user.save();
    res.json({ message: "Access granted" });
  } catch (error) {
    console.error("Error granting access:", error.message, error.stack);
    res
      .status(500)
      .json({ message: "Error granting access", error: error.message });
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
    const history = await History.find({ user: userId })
      .populate({
        path: "reservation",
        populate: { path: "collection" },
      })
      .sort({ "reservation.collection.date": -1 })
      .limit(1);

    if (history.length > 0) {
      const latestCollectionDate = history[0].reservation.collection.date;
      const accessUntil = moment(latestCollectionDate)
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
router.get("/pending-purchases", auth, async (req, res) => {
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

module.exports = router;*/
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
    const { name, description, price, points, isDisplayed, period } = req.body;
    const pack = new Pack({
      name,
      description,
      price: Number(price),
      points: Number(points),
      photo: req.file ? `/Uploads/packs/${req.file.filename}` : "",
      isDisplayed: isDisplayed === "true",
      period: Number(period),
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
    const { name, description, price, points, isDisplayed, period } = req.body;
    const updateData = {
      name,
      description,
      price: Number(price),
      points: Number(points),
      isDisplayed: isDisplayed === "true",
      period: Number(period),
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
      "Using updated packRoutes.js with deliveryOption handling - Version 2025-07-03"
    );
    const packId = req.params.packId;
    const { deliveryOption, deliveryDate, usePoints, location } = req.body;

    console.log("Received payload:", {
      deliveryOption,
      deliveryDate,
      usePoints,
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
    if (deliveryDate && moment(deliveryDate).isBefore(moment(), "day")) {
      return res
        .status(400)
        .json({ message: "Delivery date cannot be in the past" });
    }
    if (deliveryOption === "collection") {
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
          moment(date).isSame(moment(deliveryDate), "day")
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

    // Check points if usePoints is true
    if (usePoints && user.points < pack.points) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    // Check if pack is already purchased
    const alreadyPurchased = user.purchasedPacks.some(
      (p) => p.packId.toString() === packId
    );
    if (alreadyPurchased) {
      console.error("Pack already purchased:", packId);
      return res.status(400).json({ message: "Pack already purchased" });
    }

    // Log the data being pushed
    const purchaseData = {
      packId,
      status: "pending",
      location: location || "none",
      deliveryOption,
      deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
      usePoints: usePoints || false,
    };
    console.log("Pushing to purchasedPacks:", purchaseData);

    user.purchasedPacks.push(purchaseData);

    await user.save();
    console.log(
      `Purchase request submitted for pack ${packId} by user ${userId}`
    );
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

      // Deduct points if usePoints is true
      if (user.purchasedPacks[packIndex].usePoints) {
        if (user.points < pack.points) {
          return res.status(400).json({ message: "Insufficient points" });
        }
        user.points -= pack.points;
      }

      user.purchasedPacks[packIndex].status = "granted";
      user.purchasedPacks[packIndex].accessUntil = moment()
        .add(pack.period, "months")
        .toDate();
      await user.save();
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
    const packIndex = user.purchasedPacks.findIndex(
      (p) => p.packId.toString() === packId && p.status === "pending"
    );
    if (packIndex === -1) {
      return res.status(404).json({ message: "Pending purchase not found" });
    }
    user.purchasedPacks.splice(packIndex, 1);
    await user.save();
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
    const history = await History.find({ user: userId })
      .populate({
        path: "reservation",
        populate: { path: "collection" },
      })
      .sort({ "reservation.collection.date": -1 })
      .limit(1);

    if (history.length > 0) {
      const latestCollectionDate = history[0].reservation.collection.date;
      const accessUntil = moment(latestCollectionDate)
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

module.exports = router;
