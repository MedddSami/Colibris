const mongoose = require('mongoose');

const BlobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    image: { type: String, required: true }
});

const Blob = mongoose.model('Blob', BlobSchema);

module.exports = Blob;