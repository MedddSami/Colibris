const express = require('express');
const router = express.Router();
const Blob = require('../models/Blob.js');  // Utilisez le chemin relatif correct

// Read blob
router.get('/', async (req, res) => {
    try {
        const blobs = await Blob.find();
        res.status(200).send(blobs);
    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;