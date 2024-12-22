const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController.js");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, blogController.createBlog);

router.get("/", blogController.readAllBlogs);

router.get("/:id", blogController.readBlogById);

router.patch("/:id", authMiddleware, blogController.updateBlogById);

router.delete("/:id", authMiddleware, blogController.deleteBlogById);

module.exports = router;
