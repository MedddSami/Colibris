const express = require('express');
const connectDB = require('./config/db');
const connectOauthDB = require('./config/dbOauth');
const authRoutes = require('./routes/authRoutes');
const oauthRoutes = require('./routes/oauthRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const articleRoutes = require('./routes/articleRoutes')
const blogRoutes = require('./routes/blogRoutes')
const passport = require('passport');
const session = require('express-session');
const dotenv = require('dotenv');
const cors = require('cors')
require('./cron/sendReminderEmails');

dotenv.config();

const app = express();
app.use(cors())
connectDB();
connectOauthDB();

app.use(express.json());
app.use(session({
  secret: 'secret',
  resave: false,
  saveUninitialized: true
}));
app.use(passport.initialize());
app.use(passport.session());

app.use('/reg-auth', authRoutes);
app.use('/auth', oauthRoutes);
app.use('/', userRoutes);
app.use('/admin', adminRoutes);
app.use('/articles', articleRoutes)
app.use('/blogs', blogRoutes)


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));


