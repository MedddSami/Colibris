const nodemailer = require("nodemailer");
require("dotenv").config();

const sendContactMail = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, subject, message } = req.body;

    if (!firstName || !lastName || !email || !phone || !subject || !message) {
      return res.status(400).json({ error: "All fields are required." });
    }

    // Configure nodemailer transporter
    const transporter = nodemailer.createTransport({
      service: "Gmail", // Use Gmail, or configure SMTP
      auth: {
        user: process.env.EMAIL_USER, // Your email
        pass: process.env.EMAIL_PASS, // Your email password or app password
      },
    });

    // Email content (Best Practice)
    const mailOptions = {
      from: `"Contact Form" <${process.env.EMAIL_USER}>`, // Your email as sender
      replyTo: email, // User's email (so the receiver can reply directly)
      to: "58690970moiii@gmail.com", // Your email where you receive messages
      subject: `New Contact Request from ${firstName} ${lastName}`,
      html: `
        <h2>Contact Request Details</h2>
        <p><strong>Name:</strong> ${firstName} ${lastName}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);
    res
      .status(200)
      .json({ message: "Your message has been sent successfully!" });
  } catch (error) {
    console.error("Error sending email:", error);
    res
      .status(500)
      .json({ error: "Failed to send email. Please try again later." });
  }
};

module.exports = { sendContactMail };
