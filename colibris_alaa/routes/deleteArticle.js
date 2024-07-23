const express = require('express');
const router = express.Router();
const Article = require('../models/Article.js');

// Delete an article by ID
router.delete('/:id', async (req, res) => {
    try {
        const article = await Article.findByIdAndDelete(req.params.id);
        if (!article) {
            return res.status(404).send();
        }
        res.status(200).send(article);
    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;
