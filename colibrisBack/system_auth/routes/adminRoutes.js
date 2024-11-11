const express = require('express');
const router = express.Router();
const userController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/users', authMiddleware, userController.getAllUsers);

const adminController = require('../controllers/adminController');

router.post('/set-collection-dates', authMiddleware, adminController.setCollectionDates);
router.get('/users-by-date', authMiddleware, adminController.getUsersByCollectionDate);

module.exports = router;

