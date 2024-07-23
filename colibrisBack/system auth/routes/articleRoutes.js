const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController.js');

router.post('/', articleController.createArticle);

router.delete('/:id', articleController.deleteArticleById);

router.get('/', articleController.readAllArticles);

router.patch('/:id', articleController.updateArticleById);

module.exports = router;
