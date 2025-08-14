const express = require("express");
const router = express.Router();
const RefillArticle = require("./../models/RefillArticle");
const Category = require("./../models/Category"); // Add this line
const auth = require("./../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "Uploads/refill/");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error("Images only (jpeg, jpg, png)!"));
    }
  },
});

router.get("/", async (req, res) => {
  try {
    const articles = await RefillArticle.find().populate("category").lean();
    const articlesWithDefaults = articles.map((article) => ({
      ...article,
      stock: article.stock !== undefined ? article.stock : 0,
      CO2_refill: article.CO2_refill !== undefined ? article.CO2_refill : 0,
    }));
    res.status(200).json(articlesWithDefaults);
  } catch (error) {
    console.error("Error fetching refill articles:", error);
    res.status(500).json({
      message: "Error fetching refill articles",
      error: error.message,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const article = await RefillArticle.findById(req.params.id)
      .populate("category")
      .lean();
    if (!article) {
      return res.status(404).json({ message: "Refill article not found" });
    }
    // Ensure stock and CO2_refill are defined
    article.stock = article.stock !== undefined ? article.stock : 0;
    article.CO2_refill =
      article.CO2_refill !== undefined ? article.CO2_refill : 0;
    res.status(200).json(article);
  } catch (error) {
    console.error("Error fetching refill article:", error);
    res
      .status(500)
      .json({ message: "Error fetching refill article", error: error.message });
  }
});

// Add these new routes for categories
router.get("/categories", async (req, res) => {
  try {
    const categories = await Category.find().lean();
    res.status(200).json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({
      message: "Error fetching categories",
      error: error.message,
    });
  }
});

router.post("/categories", auth, async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const category = new Category({
      name,
      description: description || "",
    });

    const newCategory = await category.save();
    res.status(201).json({
      message: "Category created",
      category: newCategory,
    });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(400).json({
      message: "Error creating category",
      error: error.message,
    });
  }
});

// Modify the existing POST route to include category
router.post("/", auth, upload.single("photo"), async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const { nom, description, prix, points, stock, CO2_refill, category } =
      req.body;
    if (
      !nom ||
      prix === undefined ||
      points === undefined ||
      stock === undefined ||
      CO2_refill === undefined ||
      !category
    ) {
      return res.status(400).json({
        message:
          "Missing required fields: nom, prix, points, stock, CO2_refill, category",
      });
    }

    // Verify category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ message: "Category not found" });
    }

    const article = new RefillArticle({
      nom,
      description: description || "",
      stock: Number(stock) >= 0 ? Number(stock) : 0,
      prix: Number(prix),
      points: Number(points),
      CO2_refill: Number(CO2_refill),
      category,
      photo: req.file ? `/Uploads/refill/${req.file.filename}` : null,
    });

    const newArticle = await article.save();
    await newArticle.populate("category");
    res.status(201).json({
      message: "Refill article created",
      article: newArticle,
    });
  } catch (error) {
    console.error("Error creating refill article:", error);
    res.status(400).json({
      message: "Error creating refill article",
      error: error.message,
    });
  }
});

router.patch("/:id", auth, upload.single("photo"), async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const { nom, description, prix, points, stock, CO2_refill, category } =
      req.body;
    if (
      !nom ||
      prix === undefined ||
      points === undefined ||
      stock === undefined ||
      CO2_refill === undefined ||
      !category
    ) {
      return res.status(400).json({
        message:
          "Missing required fields: nom, prix, points, stock, CO2_refill, category",
      });
    }

    // Verify category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ message: "Category not found" });
    }

    const updateData = {
      nom,
      description: description || "",
      stock: Number(stock) >= 0 ? Number(stock) : 0,
      prix: Number(prix),
      points: Number(points),
      CO2_refill: Number(CO2_refill),
      category,
      ...(req.file && { photo: `/Uploads/refill/${req.file.filename}` }),
    };

    const article = await RefillArticle.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate("category");

    if (!article) {
      return res.status(404).json({ message: "Refill article not found" });
    }

    res.status(200).json({ message: "Refill article updated", article });
  } catch (error) {
    console.error("Error updating refill article:", error);
    res.status(400).json({
      message: "Error updating refill article",
      error: error.message,
    });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const article = await RefillArticle.findByIdAndDelete(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Refill article not found" });
    }
    res.status(200).json({ message: "Refill article deleted successfully" });
  } catch (error) {
    console.error("Error deleting refill article:", error);
    res
      .status(500)
      .json({ message: "Error deleting refill article", error: error.message });
  }
});

router.post("/validate-order", auth, async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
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
      return res.status(404).json({ maessage: "Refill article not found" });
    }

    if (article.stock === undefined) {
      article.stock = 0;
      await article.save();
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
    console.error("Error validating order:", error);
    res
      .status(500)
      .json({ message: "Error validating order", error: error.message });
  }
});

module.exports = router;
