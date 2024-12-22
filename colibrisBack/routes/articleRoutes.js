const express = require("express");
const router = express.Router();
const articleController = require("../controllers/articleController.js");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, articleController.createArticle);

router.delete("/:id", authMiddleware, articleController.deleteArticleById);

router.get("/", articleController.readAllArticles);

router.get("/:id", articleController.getArticleById);

router.patch("/:id", authMiddleware, articleController.updateArticleById);

module.exports = router;
