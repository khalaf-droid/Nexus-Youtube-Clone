const mongoose = require("mongoose");
const ChannelAnalytic = require("../models/channelAnalytics.model");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError, logProgress } = require("./helpers/logger");
const { getRandomInt } = require("./helpers/random");

const generateAnalytics = async () => {
  logInfo(`Preparing to seed Channel Analytics...`);
  
  // Creators are those with channelDescription non-empty in our seed logic
  const creators = await User.find({ channelDescription: { $ne: "" } }).select("_id").lean();
  
  if (creators.length === 0) {
    throw new Error("No creators found. Seed users first.");
  }

  const analytics = [];
  
  for (let i = 0; i < creators.length; i++) {
    const creator = creators[i];
    
    const dailyStats = [];
    const now = new Date();
    // Generate last 30 days of stats
    for (let d = 30; d >= 0; d--) {
      const date = new Date(now);
      date.setDate(date.getDate() - d);
      
      dailyStats.push({
        date,
        views: getRandomInt(10, 5000),
        subscribersGained: getRandomInt(0, 50),
        subscribersLost: getRandomInt(0, 10),
        likes: getRandomInt(5, 500),
        comments: getRandomInt(0, 100),
      });
    }

    analytics.push({
      channel: creator._id,
      totalViews: getRandomInt(1000, 5000000),
      totalSubscribers: getRandomInt(10, 100000),
      totalVideos: getRandomInt(1, 500),
      totalLikes: getRandomInt(100, 50000),
      totalComments: getRandomInt(50, 10000),
      dailyStats
    });

    if ((i + 1) % 10 === 0) logProgress(`Prepared ${i + 1} / ${creators.length} Analytics`);
  }

  console.log(); // Newline

  try {
    logInfo("Inserting analytics into database...");
    await ChannelAnalytic.insertMany(analytics, { ordered: false });
    logSuccess(`${analytics.length} Analytics seeded successfully!`);
  } catch (error) {
    logError("Error seeding analytics: " + error.message);
    throw error;
  }
};

if (require.main === module) {
  const connectDB = require("../../config/db");
  connectDB().then(() => generateAnalytics()).then(() => process.exit(0));
}

module.exports = generateAnalytics;
