const express = require("express");
const router = express.Router();
const { sendContactMail } = require("../controllers/contactController");

// Define the route for sending contact emails
router.post("/", sendContactMail);

module.exports = router;
