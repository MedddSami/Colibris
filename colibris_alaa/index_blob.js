const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');

const readBlob = require('./routes/readBlob.js');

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
app.use('/blobs', readBlob);

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});