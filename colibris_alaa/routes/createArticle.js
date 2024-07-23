const express = require('express');
const router = express.Router();
const Article = require('../models/Article.js');

// Create a new article
router.post('/', async (req, res) => {
    try {
        const article = new Article(req.body);
        await article.save();
        res.status(201).send(article);
    } catch (error) {
        res.status(400).send(error);
    }
});

module.exports = router;
