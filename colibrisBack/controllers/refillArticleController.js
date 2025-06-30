const RefillArticle = require("../models/RefillArticle.js");
const multer = require("multer");
const path = require("path");

// Configure multer for file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/refill/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

exports.createRefillArticle = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const { nom, description, stock, prix, points } = req.body;
    const photo = req.file ? `/uploads/refill/${req.file.filename}` : null;

    if (!nom || !prix || !points || !stock) {
      return res
        .status(400)
        .json({ message: "Name, price, points, and stock are required." });
    }

    const article = new RefillArticle({
      nom,
      description: description || "",
      stock: Number(stock) || 0,
      prix: Number(prix),
      points: Number(points),
      ...(photo && { photo }),
    });

    await article.save();
    res
      .status(201)
      .json({ message: "Refill article created successfully", article });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Error creating refill article", error: error.message });
  }
};

exports.deleteRefillArticleById = async (req, res) => {
  try {
    const role = req.user?.role;
    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    const article = await RefillArticle.findByIdAndDelete(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Refill article not found" });
    }
    res
      .status(200)
      .json({ message: "Refill article deleted successfully", article });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting refill article",
      error: error.message,
    });
  }
};

exports.readAllRefillArticles = async (req, res) => {
  try {
    const articles = await RefillArticle.find();
    res.status(200).json(articles);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving refill articles",
      error: error.message,
    });
  }
};

exports.updateRefillArticleById = async (req, res) => {
  try {
    const role = req.user?.role;
    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    const { nom, description, stock, prix, points } = req.body;
    const photo = req.file ? `/Uploads/refill/${req.file.filename}` : undefined;

    if (!nom || !prix || !points || stock === undefined) {
      return res
        .status(400)
        .json({ message: "Name, price, points, and stock are required." });
    }

    const updateData = {
      nom,
      description: description || "",
      stock: Number(stock) || 0,
      prix: Number(prix),
      points: Number(points),
      ...(photo && { photo }),
    };

    const article = await RefillArticle.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!article) {
      return res.status(404).json({ message: "Refill article not found" });
    }
    res
      .status(200)
      .json({ message: "Refill article updated successfully", article });
  } catch (error) {
    res.status(400).json({
      message: "Error updating refill article",
      error: error.message,
    });
  }
};

exports.getRefillArticleById = async (req, res) => {
  try {
    const article = await RefillArticle.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Refill article not found" });
    }
    res.status(200).json(article);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving refill article",
      error: error.message,
    });
  }
};

exports.validateRefillOrder = async (req, res) => {
  try {
    const role = req.user?.role;
    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const { articleId, volume } = req.body;

    if (!articleId || !volume || ![1, 2, 5].includes(Number(volume))) {
      return res.status(400).json({
        message: "Invalid article ID or volume (must be 1L, 2L, or 5L).",
      });
    }

    const article = await RefillArticle.findById(articleId);
    if (!article) {
      return res.status(404).json({ message: "Refill article not found" });
    }

    if (article.stock < volume) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    article.stock -= volume;
    await article.save();

    res
      .status(200)
      .json({ message: "Order validated, stock updated", article });
  } catch (error) {
    res.status(500).json({
      message: "Error validating order",
      error: error.message,
    });
  }
};
