const Collection = require('../models/collection');
const JWTUser = require('../models/jwtUser');
const sendEmail = require('../utils/sendEmail');

exports.setCollectionLimit = async (req, res) => {
    const { date, maxCollections } = req.body;
    try {
        let collection = await Collection.findOne({ date });
        if (collection) {
            collection.maxCollections = maxCollections;
        } else {
            collection = new Collection({ date, maxCollections });
        }
        await collection.save();
        res.json({ msg: 'Collection limit set successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.bookCollection = async (req, res) => {
    const { date } = req.body;
    const userId = req.user.id;
    try {
        const collection = await Collection.findOne({ date });
        if (!collection) {
            return res.status(400).json({ msg: 'Date not available for collection' });
        }

        if (collection.currentCollections < collection.maxCollections) {
            collection.currentCollections += 1;
            await collection.save();

            const user = await JWTUser.findById(userId);
            user.collections.push({ date });
            await user.save();

            res.json({ msg: 'Collection booked successfully' });
        } else {
            const user = await JWTUser.findById(userId);
            collection.pendingRequests.push({ userId, email: user.email, number: user.number });
            await collection.save();

            res.status(400).json({ msg: 'Maximum collections reached, request sent to admin' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.handleRequest = async (req, res) => {
    const { requestId, action, newDate } = req.body; // action can be 'accept', 'reschedule', or 'refuse'
    try {
        const collection = await Collection.findOne({ 'pendingRequests._id': requestId });
        if (!collection) {
            return res.status(400).json({ msg: 'Request not found' });
        }

        const request = collection.pendingRequests.id(requestId);
        const user = await JWTUser.findById(request.userId);

        if (action === 'accept') {
            collection.currentCollections += 1;
            user.collections.push({ date: collection.date });
        } else if (action === 'reschedule') {
            const newCollection = await Collection.findOne({ date: newDate });
            if (newCollection.currentCollections < newCollection.maxCollections) {
                newCollection.currentCollections += 1;
                user.collections.push({ date: newDate });
            } else {
                return res.status(400).json({ msg: 'New date also reached maximum collections' });
            }
        }

        collection.pendingRequests.id(requestId).remove();
        await collection.save();
        await user.save();

        sendEmail(request.email, 'Collection Request Update', `Your collection request has been ${action}`);
        res.json({ msg: `Request ${action} successfully` });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getCollectionsByDate = async (req, res) => {
    const { date } = req.body;
    try {
        const collections = await Collection.findOne({ date }).populate('pendingRequests.userId');
        if (!collections) {
            return res.status(400).json({ msg: 'No collections found for this date' });
        }
        res.json(collections);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
