const express = require("express");
const connectDB = require("./config/db");
const connectOauthDB = require("./config/dbOauth");
const authRoutes = require("./routes/authRoutes");
const oauthRoutes = require("./routes/oauthRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const articleRoutes = require("./routes/articleRoutes");
const blogRoutes = require("./routes/blogRoutes");
const notifRoutes = require("./routes/notificationRoutes");
const cartRoutes = require("./routes/cartRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const passport = require("passport");
const session = require("express-session");
const dotenv = require("dotenv");
const cors = require("cors");
const createAdmin = require("./createAdmin");
require("./cron/sendReminderEmails");
const contactRoutes = require("./routes/contactRoutes");

dotenv.config();

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: true,
  })
);
app.use(passport.initialize());
app.use(passport.session());

connectDB();
connectOauthDB();

// Routes
app.use("/reg-auth", authRoutes);
app.use("/auth", oauthRoutes);
app.use("/", userRoutes);
app.use("/admin", adminRoutes);
app.use("/articles", articleRoutes);
app.use("/blogs", blogRoutes);
app.use("/notification", notifRoutes);
app.use("/cart", cartRoutes);
app.use("/transaction", transactionRoutes);
app.use("/contact", contactRoutes);

app.use("/uploads", express.static("uploads"));

createAdmin();

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
