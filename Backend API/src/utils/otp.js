const crypto = require("crypto");

/**
 * Generates a 6-digit numeric OTP and its SHA256 hash.
 * @returns {Object} An object containing the plaintext `otp` and `hashedOTP`.
 */
const generateOTP = () => {
  // Generate a random 6-digit number
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Create a SHA-256 hash of the OTP
  const hashedOTP = crypto.createHash("sha256").update(otp).digest("hex");
  
  return { otp, hashedOTP };
};

/**
 * Hashes a given OTP string.
 * @param {string} otp - The OTP to hash.
 * @returns {string} The hashed OTP.
 */
const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

module.exports = {
  generateOTP,
  hashOTP,
};
