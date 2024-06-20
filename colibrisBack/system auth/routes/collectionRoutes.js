/*const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collectionController');
const authMiddleware = require('../middleware/authMiddleware');

// Admin routes
router.post('/set-limit', authMiddleware, collectionController.setCollectionLimit);
router.post('/handle-request', authMiddleware, collectionController.handleRequest);
router.post('/by-date', authMiddleware, collectionController.getCollectionsByDate);

// User route
router.post('/book', authMiddleware, collectionController.bookCollection);

module.exports = router;*/

const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collectionController');
const authMiddleware = require('../middleware/authMiddleware');

// Admin routes
router.post('/set-limit', authMiddleware, collectionController.setCollectionLimit);
router.post('/handle-request', authMiddleware, collectionController.handleRequest);
router.post('/by-date', authMiddleware, collectionController.getCollectionsByDate);

// User routes
router.post('/book', authMiddleware, collectionController.bookCollection);
router.get('/available-dates', authMiddleware, collectionController.getAvailableDates); // New route

module.exports = router;

