const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');

const createArticle = require('./routes/createArticle.js');
const deleteArticle = require('./routes/deleteArticle.js');
const readArticles = require('./routes/readArticle.js');
const updateArticle = require('./routes/updateArticle.js');

const app = express();
const port = 5000;

// Middleware
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/article-db', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
    console.log('Connected to MongoDB');
});

// Routes
app.use('/articles', createArticle);
app.use('/articles', deleteArticle);
app.use('/articles', readArticles);
app.use('/articles', updateArticle);

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});
