/*const JWTUser = require('../models/jwtUser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');
const dotenv = require('dotenv');
const validator = require('validator');
const crypto = require('crypto');

dotenv.config();


dotenv.config();

exports.register = async (req, res) => {
    const { name, email, number, password, location, role } = req.body;

    // Input validation
    if (!name || !email || !number || !password || !location || !role) {
        return res.status(400).json({ msg: 'Please enter all fields' });
    }

    if (!/^[a-zA-Z\s]+$/.test(name)) {
        return res.status(400).json({ msg: 'Name must contain only letters and spaces' });
    }

    if (!validator.isEmail(email)) {
        return res.status(400).json({ msg: 'Invalid email format' });
    }

    if (!/^\d{8}$/.test(number)) {
        return res.status(400).json({ msg: 'Number must be 8 digits' });
    }

    if (role !== 'particulier' && role !== 'entreprise') {
        return res.status(400).json({ msg: 'Invalid role' });
    }

    try {
        let user = await JWTUser.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'Email already exists' });
        }

        const verificationToken = crypto.randomBytes(20).toString('hex');

        user = new JWTUser({ name, email, number, password, location, role, verificationToken });
        await user.save();

        const verificationUrl = `${req.protocol}://${req.get('host')}/api/auth/verify/${verificationToken}`;
        await sendEmail(email, 'Email Verification', `Please verify your email by clicking on the link: ${verificationUrl}`);

        res.json({ msg: 'Registration successful, please check your email to verify your account' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};




const userController = require('./userController');



exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await JWTUser.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        if (!user.isVerified) {
            return res.status(400).json({ msg: 'Please verify your email before logging in' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        const payload = { user: { id: user.id, location: user.location } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, async (err, token) => {
            if (err) throw err;

            if (email === 'amenbougalmi@gmail.com') {
                return res.json({ token, redirectUrl: '/users' });
            }

            const collections = await userController.getAvailableCollectionsByLocation(user.location);
            res.json({ token, location: user.location, collections });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};



exports.resetPassword = async (req, res) => {
    const { email, newPassword } = req.body;
    try {
        let user = await JWTUser.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'User not found' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        sendEmail(email, 'Password Reset Confirmation', 'Your password has been reset successfully.');
        res.json({ msg: 'Password reset successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};


exports.sendResetCode = async (req, res) => {
    const { email } = req.body;

    try {
        let user = await JWTUser.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'User not found' });
        }

        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        user.resetCode = resetCode;
        await user.save();

        await sendEmail(email, 'Password Reset Code', `Your password reset code is ${resetCode}`);
        res.json({ msg: 'Reset code sent to email' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};




exports.verifyEmail = async (req, res) => {
    const { token } = req.params;

    try {
        const user = await JWTUser.findOne({ verificationToken: token });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid token' });
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        await user.save();

        res.json({ msg: 'Email verified successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};



exports.verifyResetCode = async (req, res) => {
    const { email, resetCode, newPassword } = req.body;

    try {
        let user = await JWTUser.findOne({ email, resetCode });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid reset code' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        user.resetCode = undefined;
        await user.save();

        await sendEmail(email, 'Password Reset Confirmation', 'Your password has been reset successfully.');
        res.json({ msg: 'Password reset successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};*/

const JWTUser = require('../models/jwtUser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');
const dotenv = require('dotenv');
const validator = require('validator');
const crypto = require('crypto');
const userController = require('./userController');

dotenv.config();

exports.register = async (req, res) => {
    const { name, email, number, password, location, role } = req.body;

    // Input validation
    if (!name || !email || !number || !password || !location || !role) {
        return res.status(400).json({ msg: 'Please enter all fields' });
    }

    if (!/^[a-zA-Z\s]+$/.test(name)) {
        return res.status(400).json({ msg: 'Name must contain only letters and spaces' });
    }

    if (!validator.isEmail(email)) {
        return res.status(400).json({ msg: 'Invalid email format' });
    }

    if (!/^\d{8}$/.test(number)) {
        return res.status(400).json({ msg: 'Number must be 8 digits' });
    }

    if (role !== 'particulier' && role !== 'entreprise') {
        return res.status(400).json({ msg: 'Invalid role' });
    }

    try {
        let user = await JWTUser.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'Email already exists' });
        }

        const verificationToken = crypto.randomBytes(20).toString('hex');

        user = new JWTUser({ name, email, number, password, location, role, verificationToken });
        await user.save();

        const verificationUrl = `${req.protocol}://${req.get('host')}/reg-auth/verify/${verificationToken}`;
        await sendEmail(email, 'Email Verification', `Please verify your email by clicking on the link: ${verificationUrl}`);

        res.json({ msg: 'Registration successful, please check your email to verify your account' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.verifyEmail = async (req, res) => {
    const { token } = req.params;

    try {
        const user = await JWTUser.findOne({ verificationToken: token });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid token' });
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        await user.save();

        res.json({ msg: 'Email verified successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await JWTUser.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        if (!user.isVerified) {
            return res.status(400).json({ msg: 'Please verify your email before logging in' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        const payload = { user: { id: user.id, location: user.location } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, async (err, token) => {
            if (err) throw err;

            if (email === 'amenbougalmi@gmail.com') {
                return res.json({ token, redirectUrl: '/users' });
            }

            const collections = await userController.getAvailableCollectionsByLocation(user.location);
            res.json({ token, location: user.location, collections });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.sendResetCode = async (req, res) => {
    const { email } = req.body;

    try {
        let user = await JWTUser.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'User not found' });
        }

        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        user.resetCode = resetCode;
        await user.save();

        await sendEmail(email, 'Password Reset Code', `Your password reset code is ${resetCode}`);
        res.json({ msg: 'Reset code sent to email' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.verifyResetCode = async (req, res) => {
    const { email, resetCode, newPassword } = req.body;
    
    try {
        // Find the user by email
        let user = await JWTUser.findOne({ email });

        // Check if the user exists and if the reset code matches
        if (!user || user.resetCode !== resetCode) {
            return res.status(400).json({ msg: 'Invalid reset code or email' });
        }

        // Generate salt for hashing the new password
        const salt = await bcrypt.genSalt(10);

        // Hash the new password
        //const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update the user's password and clear the reset code

        user.password = newPassword;
        //user.password=await bcrypt.hash(newPassword, salt)
        user.resetCode = undefined;

        // Save the updated user document
        await user.save();

        // Log to ensure password is being saved correctly
        console.log(`Password for user ${user.email} has been updated.`);

        // Send a response indicating success
        res.json({ msg: 'Password reset successfully' });
    } catch (err) {
        // Log any errors
        console.error(err.message);

        // Send a server error response
        res.status(500).send('Server error');
    }
};








