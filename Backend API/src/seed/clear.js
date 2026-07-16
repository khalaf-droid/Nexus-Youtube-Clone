const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { logInfo, logSuccess, logError } = require("./helpers/logger");

// Models
const User = require("../models/user.model");
const Video = require("../models/video.model");
const Comment = require("../models/comment.model");
const Like = require("../models/like.model");
const Subscription = require("../models/subscription.model");
const Playlist = require("../models/playlist.model");
const Notification = require("../models/notification.model");
const ChannelAnalytic = require("../models/channelAnalytics.model");

const clearDB = async () => {
  try {
    await connectDB();
    logInfo("Starting database cleanup...");

    // Order matters to respect conceptual dependencies (even if MongoDB doesn't enforce foreign keys)
    await Like.deleteMany({});
    try { await Like.collection.dropIndexes(); } catch(e) {}
    logInfo("Cleared Likes.");

    await Comment.deleteMany({});
    logInfo("Cleared Comments.");

    await Playlist.deleteMany({});
    logInfo("Cleared Playlists.");

    await Notification.deleteMany({});
    logInfo("Cleared Notifications.");

    await ChannelAnalytic.deleteMany({});
    logInfo("Cleared ChannelAnalytics.");

    await Subscription.deleteMany({});
    logInfo("Cleared Subscriptions.");

    await Video.deleteMany({});
    logInfo("Cleared Videos.");

    await User.deleteMany({});
    logInfo("Cleared Users.");

    logSuccess("Database cleared successfully!");
    if (require.main === module) process.exit(0);
  } catch (error) {
    logError("Error clearing database: " + error.message);
    if (require.main === module) process.exit(1);
    throw error;
  }
};

if (require.main === module) {
  clearDB();
}

module.exports = clearDB;
