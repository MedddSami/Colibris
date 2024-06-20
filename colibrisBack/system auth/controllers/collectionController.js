const Collection = require('../models/collection');
const JWTUser = require('../models/jwtUser');
const sendEmail = require('../utils/sendEmail');
const PendingRequest = require('../models/PendingRequest');
const mongoose = require('mongoose');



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




/*exports.bookCollection = async (req, res) => {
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
            const pendingRequest = new PendingRequest({ userId, collectionId: collection._id, date });
            await pendingRequest.save();

            res.status(400).json({ msg: 'Maximum collections reached, request sent to admin' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};*/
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
            const pendingRequest = new PendingRequest({ userId, collectionId: collection._id, date });
            await pendingRequest.save();

            sendEmail(
                'amenbougalmi@gmail.com', 
                'New Collection Request',
                `A new collection request has been made by ${user.email} (${user.number}).`
            );

            res.status(400).json({ msg: 'Maximum collections reached, request sent to admin' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};


/*exports.handleRequest = async (req, res) => {
    const { requestId, action, newDate } = req.body; // action can be 'accept', 'reschedule', or 'refuse'
    try {
        // Find the pending request
        const pendingRequest = await PendingRequest.findById(requestId);
        if (!pendingRequest) {
            return res.status(400).json({ msg: 'Request not found' });
        }

        const { userId, collectionId } = pendingRequest;

        // Find the user from JWTUser or OAuthUser model
        let user = await JWTUser.findById(userId);
        if (!user) {
            user = await OAuthUser.findById(userId);
        }

        if (!user) {
            return res.status(400).json({ msg: 'User not found' });
        }

        const email = user.email;

        // Handle the action
        if (action === 'accept') {
            const collection = await Collection.findById(collectionId);
            if (!collection) {
                return res.status(400).json({ msg: 'Collection not found' });
            }

            collection.currentCollections += 1;
            await collection.save();

            // Add the collection to the user's collections
            user.collections.push({ date: collection.date });
            await user.save();

            sendEmail(email, 'Collection Request Update', `Your collection request has been accepted`);
        } else if (action === 'reschedule') {
            const newCollection = await Collection.findOne({ date: newDate });
            if (!newCollection) {
                return res.status(400).json({ msg: 'New collection date not found' });
            }

            if (newCollection.currentCollections < newCollection.maxCollections) {
                newCollection.currentCollections += 1;
                await newCollection.save();

                // Add the new collection date to the user's collections
                user.collections.push({ date: newDate });
                await user.save();

                sendEmail(email, 'Collection Request Update', `Your collection request has been rescheduled to ${newDate}`);
            } else {
                return res.status(400).json({ msg: 'New date also reached maximum collections' });
            }
        } else if (action === 'refuse') {
            sendEmail(email, 'Collection Request Update', `Your collection request has been refused`);
        }

        // Remove the pending request
        await PendingRequest.findByIdAndDelete(requestId);

        res.json({ msg: `Request ${action} successfully` });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};*/
exports.handleRequest = async (req, res) => {
    const { requestId, action, newDate } = req.body; // action can be 'accept', 'reschedule', or 'refuse'
    try {
        // Find the pending request
        const pendingRequest = await PendingRequest.findById(requestId);
        if (!pendingRequest) {
            return res.status(400).json({ msg: 'Request not found' });
        }

        const { userId, collectionId } = pendingRequest;

        // Find the user from JWTUser or OAuthUser model
        let user = await JWTUser.findById(userId);
        if (!user) {
            user = await OAuthUser.findById(userId);
        }

        if (!user) {
            return res.status(400).json({ msg: 'User not found' });
        }

        const email = user.email;

        // Handle the action
        if (action === 'accept') {
            const collection = await Collection.findById(collectionId);
            if (!collection) {
                return res.status(400).json({ msg: 'Collection not found' });
            }

            collection.currentCollections += 1;
            await collection.save();

            // Add the collection to the user's collections
            user.collections.push({ date: collection.date });
            await user.save();

            sendEmail(email, 'Collection Request Update', `Your collection request has been accepted`);
        } else if (action === 'reschedule') {
            const newCollection = await Collection.findOne({ date: newDate });
            if (!newCollection) {
                return res.status(400).json({ msg: 'New collection date not found' });
            }

            if (newCollection.currentCollections < newCollection.maxCollections) {
                newCollection.currentCollections += 1;
                await newCollection.save();

                // Add the new collection date to the user's collections
                user.collections.push({ date: newDate });
                await user.save();

                sendEmail(email, 'Collection Request Update', `Your collection request has been rescheduled to ${newDate}`);
            } else {
                return res.status(400).json({ msg: 'New date also reached maximum collections' });
            }
        } else if (action === 'refuse') {
            // Find alternative dates
            const alternativeDates = await Collection.find({ currentCollections: { $lt: maxCollections } }).select('date');
            const alternativeDatesStr = alternativeDates.map(dateObj => dateObj.date.toISOString().split('T')[0]).join(', ');

            sendEmail(email, 'Collection Request Update', `Your collection request has been refused. Available dates are: ${alternativeDatesStr}`);
        }

        // Remove the pending request
        await PendingRequest.findByIdAndDelete(requestId);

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

exports.getAvailableDates = async (req, res) => {
    try {
        const availableDates = await Collection.find({ currentCollections: { $lt: maxCollections } }).select('date');
        res.json(availableDates);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

