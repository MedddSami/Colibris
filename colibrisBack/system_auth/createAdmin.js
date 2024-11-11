const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const JWTUser = require('./models/jwtUser');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const createAdmin = async () => {
    const email = 'amenbougalmi@gmail.com';
    const password = 'admin123';
    const name = 'admin';
    const number = '00000000';
    const location = 'xxxx';

    try {
        let user = await JWTUser.findOne({ email });
        if (user) {
            console.log('Admin already exists');
            return;
        }


        user = new JWTUser({ name, email, number, location, password });
        await user.save();
        console.log('Admin created');
    } catch (err) {
        console.error(err.message);
    } finally {
        mongoose.connection.close();
    }
};

createAdmin();
