const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const Notification = require("../models/notification.model");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError, logProgress } = require("./helpers/logger");
const { getRandomElements, getRandomBoolean } = require("./helpers/random");

const generateNotifications = async (count = 1000) => {
  logInfo(`Preparing to seed ${count} Notifications...`);
  
  const users = await User.find({}).select("_id").lean();
  
  if (users.length < 2) {
    throw new Error("Missing users.");
  }

  const notifications = [];
  const types = ["SUBSCRIPTION", "COMMENT", "REPLY", "VIDEO"];
  
  for (let i = 0; i < count; i++) {
    const recipient = getRandomElements(users, 1)[0]._id;
    let sender = getRandomElements(users, 1)[0]._id;
    
    // Prevent self-notification
    while (sender.toString() === recipient.toString()) {
      sender = getRandomElements(users, 1)[0]._id;
    }

    const type = getRandomElements(types, 1)[0];
    let content = "";
    
    if (type === "SUBSCRIPTION") content = "has subscribed to your channel!";
    if (type === "COMMENT") content = "commented on your video.";
    if (type === "REPLY") content = "replied to your comment.";
    if (type === "VIDEO") content = "uploaded a new video.";

    notifications.push({
      recipient,
      sender,
      type,
      content,
      read: getRandomBoolean()
    });

    if ((i + 1) % 100 === 0) logProgress(`Prepared ${i + 1} / ${count} Notifications`);
  }

  console.log(); // Newline

  try {
    logInfo("Inserting notifications into database...");
    await Notification.insertMany(notifications, { ordered: false });
    logSuccess(`${count} Notifications seeded successfully!`);
  } catch (error) {
    logError("Error seeding notifications: " + error.message);
    throw error;
  }
};

if (require.main === module) {
  const connectDB = require("../../config/db");
  connectDB().then(() => generateNotifications(1000)).then(() => process.exit(0));
}

module.exports = generateNotifications;
