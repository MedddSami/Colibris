const Article = require("../models/Article.js");
const Category = require("../models/Category.js");
const multer = require("multer");
const path = require("path");
const Cart = require("../models/Cart.js");

// Configure multer for file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Store images in "Uploads" folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

exports.createArticle = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const {
      nom,
      type,
      description,
      quantite,
      prix,
      points,
      plateforme,
      code,
      stock,
      CO2,
      category,
    } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : null;

    // Validate category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const article = new Article({
      nom,
      type,
      description,
      quantite,
      prix,
      points,
      plateforme,
      code,
      stock: stock ? Number(stock) : 0,
      CO2: CO2 ? Number(CO2) : 0,
      category,
      ...(photo && { photo }),
    });

    await article.save();
    res.status(201).json({ message: "Article created successfully", article });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Error creating article", error: error.message });
  }
};

// Function to delete an article by ID
exports.deleteArticleById = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    // Remove the article from all carts
    await Cart.updateMany(
      { "items.article": req.params.id },
      { $pull: { items: { article: req.params.id } } }
    );

    res.status(200).json({ message: "Article deleted successfully", article });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting article",
      error: error.message,
    });
  }
};

// Function to read all articles
exports.readAllArticles = async (req, res) => {
  try {
    const articles = await Article.find().populate("category", "name");
    res.status(200).json(articles);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving articles",
      error: error.message,
    });
  }
};

// Function to update an article by ID
exports.updateArticleById = async (req, res) => {
  try {
    const role = req.user?.role;

    // Check if the user is an admin
    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    const { CO2, category, ...otherFields } = req.body;

    // Validate category exists if provided
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(400).json({ message: "Invalid category ID" });
      }
    }

    const updateData = {
      ...otherFields,
      CO2: CO2 ? Number(CO2) : 0,
      ...(category && { category }),
    };
    const article = await Article.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate("category", "name");
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }
    res.status(200).json({ message: "Article updated successfully", article });
  } catch (error) {
    res.status(400).json({
      message: "Error updating article",
      error: error.message,
    });
  }
};

// Function to get an article by ID
exports.getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id).populate(
      "category",
      "name"
    );
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }
    res.status(200).json(article);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving article",
      error: error.message,
    });
  }
};
