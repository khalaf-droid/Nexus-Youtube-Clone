const nodemailer = require("nodemailer");

// 1. Create a singleton transporter using SMTP settings from environment variables.
// This prevents memory leaks and connection exhaustion compared to creating it per-request.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: parseInt(process.env.SMTP_PORT, 10) === 465, // true for 465, false for 587 (STARTTLS)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// 2. Add startup verification to ensure the server fails loudly if SMTP is misconfigured.
transporter
  .verify()
  .then(() => {
    console.log("✅ [SMTP] Connected to email server successfully.");
  })
  .catch((err) => {
    console.error("❌ [SMTP] CRITICAL: Failed to connect to email server on startup:", err);
    // Note: We don't strictly process.exit() here in case SMTP is temporarily down,
    // but the error is logged very loudly.
  });

/**
 * Sends an email using Nodemailer.
 * @param {Object} options - Email options.
 * @param {string} options.email - Recipient email.
 * @param {string} options.subject - Email subject.
 * @param {string} options.message - Plaintext email message.
 * @param {string} options.html - HTML email message (optional).
 */
const sendEmail = async (options) => {
  try {
    console.log(`[EMAIL] Preparing to send email to ${options.email}`);
    
    // Define the email message
    const message = {
      from: `${process.env.FROM_NAME || "Nexus"} <${process.env.FROM_EMAIL || "noreply@nexus.com"}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html,
    };

    console.log(`[EMAIL] Calling transporter.sendMail()...`);
    
    // Send the email
    const info = await transporter.sendMail(message);
    
    console.log(`[EMAIL] ✅ sendMail success. Message ID: ${info.messageId}`);
    return info;
  } catch (error) {
    // 3. Robust Error Handling: Never silently ignore failures.
    console.error(`[EMAIL] ❌ sendMail failure!`, error);
    console.error(`[EMAIL] Stack trace:`, error.stack);
    throw error; // Re-throw to ensure calling controller knows it failed
  }
};

module.exports = sendEmail;
