const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        unique: true,
    },
    maxCollections: {
        type: Number,
        required: true,
    },
    currentCollections: {
        type: Number,
        default: 0,
    }
});

module.exports = mongoose.model('Collection', collectionSchema);
