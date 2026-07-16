const mongoose = require("mongoose");
const Subscription = require("../models/subscription.model");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError, logProgress } = require("./helpers/logger");
const { getRandomElements } = require("./helpers/random");

const generateSubscriptions = async () => {
  logInfo("Preparing to seed Subscriptions...");
  
  const users = await User.find({}).select("_id").lean();
  
  if (users.length < 2) {
    throw new Error("Not enough users to create subscriptions.");
  }

  const subscriptions = [];
  const usedKeys = new Set();
  // Assume each user subscribes to 10 random channels on average
  const count = users.length * 10;
  
  let attempts = 0;
  while (subscriptions.length < count && attempts < count * 2) {
    const subscriber = getRandomElements(users, 1)[0];
    const channel = getRandomElements(users, 1)[0];
    
    if (subscriber._id.toString() !== channel._id.toString()) {
      const key = `${subscriber._id}_${channel._id}`;
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        subscriptions.push({ subscriber: subscriber._id, channel: channel._id });
        if (subscriptions.length % 100 === 0) logProgress(`Prepared ${subscriptions.length} Subscriptions`);
      }
    }
    attempts++;
  }

  console.log(); // Newline

  try {
    logInfo("Inserting subscriptions into database...");
    await Subscription.insertMany(subscriptions, { ordered: false });
    logSuccess(`${subscriptions.length} Subscriptions seeded successfully!`);
  } catch (error) {
    if (error.code === 11000) {
      logInfo("Some duplicates skipped by insertMany. This is fine.");
    } else {
      logError("Error seeding subscriptions: " + error.message);
      throw error;
    }
  }
};

if (require.main === module) {
  const connectDB = require("../../config/db");
  connectDB().then(() => generateSubscriptions()).then(() => process.exit(0));
}

module.exports = generateSubscriptions;
