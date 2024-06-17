const mongoose = require('mongoose');

const PendingRequestSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'JWTUser', required: true },
    collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', required: true },
    requestedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('PendingRequest', PendingRequestSchema);
