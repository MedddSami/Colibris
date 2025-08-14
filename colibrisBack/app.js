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
const refillArticleRoutes = require("./routes/refillArticleRoutes");
const refillCartRoutes = require("./routes/refillCartRoutes");
const adminController = require("./controllers/adminController");
const packRoutes = require("./routes/packRoutes");
const passport = require("passport");
const session = require("express-session");
const dotenv = require("dotenv");
const cors = require("cors");
const createAdmin = require("./createAdmin");
const categoryRoutes = require("./routes/categoryRoutes");
require("./cron/sendReminderEmails");
const contactRoutes = require("./routes/contactRoutes");
const fs = require("fs");
const path = require("path");
const orderRoutes = require("./routes/orderRoutes");
const pdfRouter = require("./routes/pdf");
const metricsRoutes = require("./routes/metricsRoutes");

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

// Create uploads directories if they don't exist
const uploadDirs = [
  path.join(__dirname, "uploads/refill"),
  path.join(__dirname, "Uploads/packs"),
];
uploadDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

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
app.use("/refill-articles", refillArticleRoutes);
app.use("/refill-cart", refillCartRoutes);
app.use("/packs", packRoutes);
app.use("/orders", orderRoutes);
app.use("/api/pdf", pdfRouter);
app.use("/uploads", express.static("uploads"));
app.use("/uploads/refill", express.static("uploads/refill"));
app.use("/uploads/packs", express.static("uploads/packs"));
app.use("/metrics", metricsRoutes);
app.use("/api/categories", categoryRoutes);
createAdmin();
adminController.initializeChiffres();
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
