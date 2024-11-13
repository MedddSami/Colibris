const JWTUser = require('../models/jwtUser');
const Collection = require('../models/collection');
const sendEmail = require('../utils/sendEmail');
const mongoose = require('mongoose');

exports.sendReminderEmails = async () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    try {
        const users = await JWTUser.aggregate([
            {
                $lookup: {
                    from: 'collections',
                    localField: 'collections',
                    foreignField: '_id',
                    as: 'collections'
                }
            },
            {
                $unwind: '$collections'
            },
            {
                $match: {
                    'collections.date': {
                        $gte: new Date(tomorrow.setHours(0, 0, 0, 0)),
                        $lt: new Date(tomorrow.setHours(23, 59, 59, 999))
                    }
                }
            },
            {
                $group: {
                    _id: '$_id',
                    name: { $first: '$name' },
                    email: { $first: '$email' },
                    collections: { $push: '$collections' }
                }
            }
        ]);

        users.forEach(user => {
            user.collections.forEach(collection => {
                const subject = 'Reminder: Upcoming Collection';
                const message = `Dear ${user.name},\n\nThis is a reminder for your upcoming collection scheduled on ${collection.date}.\n\nThank you.`;
                sendEmail(user.email, subject, message);
                console.log(`Reminder email sent to ${user.email} for collection on ${collection.date}`);
            });
        });

    } catch (err) {
        console.error(err.message);
    }
};

