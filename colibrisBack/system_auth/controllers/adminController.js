const JWTUser = require('../models/jwtUser');
const OAuthUser = require('../models/oauthUser');

exports.getAllUsers = async (req, res) => {
    try {
        const jwtUsers = await JWTUser.find({});
        const oauthUsers = await OAuthUser.find({});

        res.json({ jwtUsers, oauthUsers });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

const Collection = require('../models/collection');

exports.setCollectionDates = async (req, res) => {
    const { location, dates } = req.body;
    try {
        const collections = await Collection.insertMany(dates.map(({ date, time }) => ({ location, date, time })));
        res.json(collections);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getUsersByCollectionDate = async (req, res) => {
    const { date } = req.body;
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
                    'collections.date': new Date(date)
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

        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};


