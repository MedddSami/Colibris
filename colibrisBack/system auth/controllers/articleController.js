const Article = require('../models/Article.js');

// Function to create a new article
const createArticle = async (req, res) => {
    try {
        const article = new Article(req.body);
        await article.save();
        res.status(201).send(article);
    } catch (error) {
        res.status(400).send(error);
    }
};

// Function to delete an article by ID
const deleteArticleById = async (req, res) => {
    try {
        const article = await Article.findByIdAndDelete(req.params.id);
        if (!article) {
            return res.status(404).send();
        }
        res.status(200).send(article);
    } catch (error) {
        res.status(500).send(error);
    }
};

// Function to read all articles
const readAllArticles = async (req, res) => {
    try {
        const articles = await Article.find();
        res.status(200).send(articles);
    } catch (error) {
        res.status(500).send(error);
    }
};

// Function to update an article by ID
const updateArticleById = async (req, res) => {
    try {
        const article = await Article.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!article) {
            return res.status(404).send();
        }
        res.status(200).send(article);
    } catch (error) {
        res.status(400).send(error);
    }
};

module.exports = {
    createArticle,
    deleteArticleById,
    readAllArticles,
    updateArticleById,
};
