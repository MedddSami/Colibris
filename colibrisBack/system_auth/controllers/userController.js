const Collection = require('../models/collection');
const JWTUser = require('../models/jwtUser');

const getAvailableCollectionsByLocation = async (location) => {
    const currentDate = new Date();
    const futureDate = new Date();
    futureDate.setDate(currentDate.getDate() + 14);

    try {
        const collections = await Collection.find({
            location,
            date: { $gte: currentDate, $lte: futureDate }
        });
        return collections;
    } catch (err) {
        console.error(err.message);
        throw new Error('Server error');
    }
};

exports.getAvailableCollectionsByLocation = getAvailableCollectionsByLocation;

exports.getAvailableCollections = async (req, res) => {
    const { location } = req.user;
    try {
        const collections = await getAvailableCollectionsByLocation(location);
        res.json(collections);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.bookCollection = async (req, res) => {
    const { collectionId } = req.body;
    try {
        const user = await JWTUser.findById(req.user.id);
        user.collections.push(collectionId);
        await user.save();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

const sendEmail = require('../utils/sendEmail');
const schedule = require('node-schedule');
exports.sendReminderEmail = async (req, res) => {
    try {
        const user = await JWTUser.findById(req.user.id).populate('collections');

        if (!user.collections || user.collections.length === 0) {
            return res.status(404).json({ msg: 'No collections found for the user' });
        }

        user.collections.forEach(collection => {
            const reminderDate = new Date(collection.date);
            reminderDate.setDate(reminderDate.getDate() - 1); // Set to one day before the collection date

            const emailContent = `You have a collection scheduled for ${collection.date.toDateString()} at ${collection.time}`;

            schedule.scheduleJob(reminderDate, function() {
                sendEmail(user.email, 'Collection Reminder', emailContent);
                console.log(`Scheduled email sent to ${user.email} for collection on ${collection.date.toDateString()} at ${collection.time}`);
            });

            console.log(`Email scheduled for ${user.email} on ${reminderDate.toDateString()}`);
        });

        res.json({ msg: 'Reminder emails scheduled successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};


