const express = require('express');
const router = express.Router();
const Article = require('../models/Article');  // Utilisez le chemin relatif correct

// Read all articles
router.get('/', async (req, res) => {
    try {
        const articles = await Article.find();
        res.status(200).send(articles);
    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;

