const RefillArticle = require("../models/RefillArticle.js");
const Category = require("../models/Category.js");
const multer = require("multer");
const path = require("path");

// Configure multer for file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "Uploads/refill/");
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

    const { nom, description, stock, prix, points, category, CO2_refill } =
      req.body;
    const photo = req.file ? `/Uploads/refill/${req.file.filename}` : null;

    // Validate category exists (same as articleController)
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const article = new RefillArticle({
      nom,
      description: description || "",
      stock: Number(stock) || 0,
      prix: Number(prix),
      points: Number(points),
      CO2_refill: Number(CO2_refill) || 0,
      category: categoryExists._id, // Use the validated category ID
      ...(photo && { photo }),
    });

    await article.save();

    // Populate the category before sending response
    const populatedArticle = await RefillArticle.findById(article._id).populate(
      "category",
      "name"
    );

    res.status(201).json({
      message: "Refill article created successfully",
      article: populatedArticle,
    });
  } catch (error) {
    console.error("Create refill article error:", error);
    res.status(400).json({
      message: "Error creating refill article",
      error: error.message,
    });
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
    const articles = await RefillArticle.find().populate("category", "name");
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
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const { nom, description, stock, prix, points, category, CO2_refill } =
      req.body;
    const photo = req.file ? `/Uploads/refill/${req.file.filename}` : undefined;

    // Validate category exists if provided (same as articleController)
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(400).json({ message: "Invalid category ID" });
      }
    }

    const updateData = {
      ...(nom && { nom }),
      ...(description && { description }),
      ...(stock !== undefined && { stock: Number(stock) }),
      ...(prix && { prix: Number(prix) }),
      ...(points && { points: Number(points) }),
      ...(CO2_refill && { CO2_refill: Number(CO2_refill) }),
      ...(category && { category }), // Only include if provided
      ...(photo && { photo }),
    };

    const article = await RefillArticle.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    ).populate("category", "name");

    if (!article) {
      return res.status(404).json({ message: "Refill article not found" });
    }

    res.status(200).json({
      message: "Refill article updated successfully",
      article,
    });
  } catch (error) {
    console.error("Update refill article error:", error);
    res.status(400).json({
      message: "Error updating refill article",
      error: error.message,
    });
  }
};

exports.getRefillArticleById = async (req, res) => {
  try {
    const article = await RefillArticle.findById(req.params.id).populate(
      "category",
      "name"
    );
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
