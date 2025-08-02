const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, orderController.createOrder);
router.get("/admin", authMiddleware, orderController.getAllOrders);
router.get("/admin/refill", authMiddleware, orderController.getRefillOrders);
router.get("/admin/shop", authMiddleware, orderController.getShopOrders);
router.get("/user/refill", authMiddleware, orderController.getUserRefillOrders);
router.get("/user/shop", authMiddleware, orderController.getUserShopOrders);
router.patch("/confirm/:id", authMiddleware, orderController.confirmOrder);
router.get("/points", authMiddleware, orderController.getUserPoints);
router.delete("/:id", authMiddleware, orderController.deleteOrder);

module.exports = router;
