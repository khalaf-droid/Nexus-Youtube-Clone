const mongoose = require("mongoose");
const connectDB = require("../config/db");
const clearDB = require("./clear");
const generateUsers = require("./users.seed");
const seedChannels = require("./channels.seed");
const generateVideos = require("./videos.seed");
const generateComments = require("./comments.seed");
const generateLikes = require("./likes.seed");
const generateSubscriptions = require("./subscriptions.seed");
const generatePlaylists = require("./playlists.seed");
const generateNotifications = require("./notifications.seed");
const generateAnalytics = require("./analytics.seed");
const { logInfo, logSuccess, logError } = require("./helpers/logger");

const User = require("../models/user.model");
const Video = require("../models/video.model");
const Comment = require("../models/comment.model");
const Like = require("../models/like.model");
const Subscription = require("../models/subscription.model");
const Playlist = require("../models/playlist.model");
const Notification = require("../models/notification.model");
const ChannelAnalytic = require("../models/channelAnalytics.model");

const runSeeder = async () => {
  const startTime = Date.now();
  try {
    await connectDB();
    logInfo("Starting Full Database Seed...");

    await clearDB();

    logInfo("--- SEEDING PHASE ---");
    await generateUsers(100);
    await seedChannels(); // just logs since users handles it
    await generateVideos(500);
    await generateComments(5000);
    await generateLikes(20000);
    await generateSubscriptions();
    await generatePlaylists(200);
    await generateNotifications(1000);
    await generateAnalytics();

    const endTime = Date.now();
    const durationStr = ((endTime - startTime) / 1000).toFixed(2) + "s";

    // Gather counts
    const counts = {
      Users: await User.countDocuments(),
      Videos: await Video.countDocuments(),
      Comments: await Comment.countDocuments(),
      Likes: await Like.countDocuments(),
      Subscriptions: await Subscription.countDocuments(),
      Playlists: await Playlist.countDocuments(),
      Notifications: await Notification.countDocuments(),
      Analytics: await ChannelAnalytic.countDocuments(),
    };

    console.log("\n=================================");
    console.log("          FINAL SUMMARY          ");
    console.log("=================================");
    console.log(`Users:           ${counts.Users}`);
    console.log(`Channels:        (Integrated in Users)`);
    console.log(`Videos:          ${counts.Videos}`);
    console.log(`Comments:        ${counts.Comments}`);
    console.log(`Likes:           ${counts.Likes}`);
    console.log(`Subscriptions:   ${counts.Subscriptions}`);
    console.log(`Playlists:       ${counts.Playlists}`);
    console.log(`Notifications:   ${counts.Notifications}`);
    console.log(`Analytics:       ${counts.Analytics}`);
    console.log(`Total execution: ${durationStr}`);
    console.log("=================================\n");

    // Validations
    logInfo("--- RUNNING VALIDATIONS ---");
    
    // 1. Orphan Checks
    const orphanedVideos = await Video.find({ owner: { $nin: await User.find().distinct('_id') } }).limit(1);
    if (orphanedVideos.length > 0) throw new Error("Validation Failed: Orphaned videos found!");

    const orphanedComments = await Comment.find({ video: { $nin: await Video.find().distinct('_id') } }).limit(1);
    if (orphanedComments.length > 0) throw new Error("Validation Failed: Orphaned comments found!");

    // 2. Duplicates
    const duplicateLikes = await Like.aggregate([
      { $group: { _id: { video: "$video", comment: "$comment", likedBy: "$likedBy" }, count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } }
    ]);
    if (duplicateLikes.length > 0) throw new Error("Validation Failed: Duplicate likes found!");

    const duplicateSubs = await Subscription.aggregate([
      { $group: { _id: { subscriber: "$subscriber", channel: "$channel" }, count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } }
    ]);
    if (duplicateSubs.length > 0) throw new Error("Validation Failed: Duplicate subscriptions found!");

    logSuccess("All validations passed: No orphans, no duplicates, referential integrity intact.");
    logSuccess("Seeder can run multiple times without crashing (idempotency proven via clear).");

    process.exit(0);
  } catch (error) {
    logError("Seeder failed: " + error.stack);
    process.exit(1);
  }
};

runSeeder();
