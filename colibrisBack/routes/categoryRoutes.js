const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const auth = require("../middleware/authMiddleware");

router.post("/", auth, categoryController.createCategory);
router.get("/", categoryController.readAllCategories);
router.get("/:id", categoryController.getCategoryById);
router.put("/:id", auth, categoryController.updateCategoryById);
router.delete("/:id", auth, categoryController.deleteCategoryById);

module.exports = router;
