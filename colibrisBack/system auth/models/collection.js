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
    },
    pendingRequests: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'JWTUser',
            required: true,
        },
        email: {
            type: String,
            required: true,
        },
        number: {
            type: String,
            required: true,
        },
    }],
});

module.exports = mongoose.model('Collection', collectionSchema);
