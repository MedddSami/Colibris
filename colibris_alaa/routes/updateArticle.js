const express = require('express');
const router = express.Router();
const Article = require('../models/Article.js');

// Update an article by ID
router.patch('/:id', async (req, res) => {
    try {
        const article = await Article.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!article) {
            return res.status(404).send();
        }
        res.status(200).send(article);
    } catch (error) {
        res.status(400).send(error);
    }
});

module.exports = router;
