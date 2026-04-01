const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const userController = require("../controllers/userController");

// Route to get all users
router.get("/users", authMiddleware, adminController.getUsersByRole);

// Route to set collection dates
router.post(
  "/set-collection-dates",
  authMiddleware,
  adminController.setCollectionDates
);
// First changes
router.get("/badge-criteria", adminController.getBadgeCriteria);
router.put("/badge-criteria", adminController.updateBadgeCriteria);
router.get("/chiffres", adminController.getChiffres);
router.put("/chiffres/:id", authMiddleware, adminController.updateChiffre);
router.post(
  "/reservations/:id/respond",
  authMiddleware,
  adminController.adminRespondToSuggestedCollection
);
router.post(
  "/reservations/:id/handle-reported",
  authMiddleware,
  adminController.handleReportedReservation
);
// Route to get users by reservation date
router.get(
  "/reservations-by-date",
  authMiddleware,
  adminController.getUsersByReservationDate
);

// Route to update a user request
router.patch(
  "/reservations/:id",
  authMiddleware,
  adminController.handleReservationDecision
);

// Route to refuse or accept an entreprise request
router.put(
  "/accept-or-refuse",
  authMiddleware,
  adminController.acceptOrRefuseEntreprise
);

// check git 
router.put("/collection/:id", authMiddleware, adminController.updateCollection);

router.patch(
  "/reservations/:id/mark-paid",
  authMiddleware,
  adminController.markReservationAsPaid
);

router.get(
  "/available-collections",
  authMiddleware,
  adminController.getAvailableCollections
);

router.get("/all-users", authMiddleware, adminController.getAllUsers);
router.get("/enterprises", authMiddleware, adminController.getEnterprises);
router.get("/reservations", authMiddleware, adminController.getAllReservations);

router.delete(
  "/collection/:id",
  authMiddleware,
  adminController.deleteCollection
);

router.get("/actions", adminController.getActions);
router.post("/actions", adminController.createAction);
router.patch("/actions/:id", adminController.updateAction);
router.delete("/actions/:id", adminController.deleteAction);

module.exports = router;
