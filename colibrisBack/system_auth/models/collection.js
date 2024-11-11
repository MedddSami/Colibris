const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema({
    location: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true } // Added time field
});

module.exports = mongoose.model('Collection', collectionSchema);
