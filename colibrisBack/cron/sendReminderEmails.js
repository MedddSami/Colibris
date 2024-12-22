const mongoose = require("mongoose");
const Reservation = require("../models/reservation");
const JWTUser = require("../models/jwtUser");
const sendEmail = require("../utils/sendEmail");

function setToMidnight(date) {
  const newDate = new Date(date);
  newDate.setHours(0, 0, 0, 0);
  return newDate;
}

exports.sendReminderEmails = async () => {
  try {
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setHours(today.getHours() + 24);

    const targetDateMidnight = setToMidnight(targetDate);

    const reservations = await Reservation.find()
      .populate("user")
      .populate("collection");

    console.log(reservations);

    reservations.forEach((reservation) => {
      const collectionDate = new Date(reservation.collection.date);
      const userEmail = reservation.user.email;
      const userName = reservation.user.name;

      const collectionDateMidnight = setToMidnight(collectionDate);

      if (collectionDateMidnight.getTime() === targetDateMidnight.getTime()) {
        const subject = "Reminder: Upcoming Collection in 24 hours";
        const message = `Dear ${userName},\n\nThis is a reminder that your collection scheduled for ${collectionDate.toDateString()} at ${collectionDate.toLocaleTimeString()} is in 48 hours.\n\nThank you.`;
        sendEmail(userEmail, subject, message);
        console.log(
          `Reminder email sent to ${userEmail} for collection on ${collectionDate}`
        );
      }
    });
  } catch (err) {
    console.error("Error sending reminder emails:", err.message);
  }
};

// Schedule the job to run at 12:18 PM every day
const cron = require("node-cron");
cron.schedule("30 08 * * *", async () => {
  console.log("Running reminder emails batch job every day at 08:30 AM...");
  await exports.sendReminderEmails();
});
