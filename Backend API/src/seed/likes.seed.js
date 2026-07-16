const mongoose = require("mongoose");
const Like = require("../models/like.model");
const Video = require("../models/video.model");
const Comment = require("../models/comment.model");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError, logProgress } = require("./helpers/logger");
const { getRandomElements } = require("./helpers/random");

const generateLikes = async (count = 20000) => {
  logInfo(`Preparing to seed ${count} Likes...`);
  
  const users = await User.find({}).select("_id").lean();
  const videos = await Video.find({}).select("_id").lean();
  const comments = await Comment.find({}).select("_id").lean();
  
  if (users.length === 0 || (videos.length === 0 && comments.length === 0)) {
    throw new Error("Missing users, videos, or comments.");
  }

  const likes = [];
  const usedKeys = new Set();
  
  const videoLikeCount = Math.floor(count * 0.7); // 70% video likes
  const commentLikeCount = count - videoLikeCount; // 30% comment likes

  // Generate video likes
  let attempts = 0;
  while (likes.length < videoLikeCount && attempts < count * 2) {
    const video = getRandomElements(videos, 1)[0];
    const user = getRandomElements(users, 1)[0];
    const key = `v_${video._id}_${user._id}`;
    
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      likes.push({ video: video._id, likedBy: user._id });
      if (likes.length % 1000 === 0) logProgress(`Prepared ${likes.length} / ${count} Likes`);
    }
    attempts++;
  }

  // Generate comment likes
  attempts = 0;
  const currentLen = likes.length;
  while (likes.length < currentLen + commentLikeCount && attempts < count * 2) {
    if (comments.length === 0) break;
    const comment = getRandomElements(comments, 1)[0];
    const user = getRandomElements(users, 1)[0];
    const key = `c_${comment._id}_${user._id}`;
    
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      likes.push({ comment: comment._id, likedBy: user._id });
      if (likes.length % 1000 === 0) logProgress(`Prepared ${likes.length} / ${count} Likes`);
    }
    attempts++;
  }

  console.log(); // Newline

  try {
    logInfo("Inserting likes into database (batching)...");
    await Like.insertMany(likes, { ordered: false });
    logSuccess(`${likes.length} Likes seeded successfully!`);
  } catch (error) {
    if (error.code === 11000) {
      logInfo("Some duplicates skipped by insertMany (ordered: false). This is fine.");
    } else {
      logError("Error seeding likes: " + error.message);
      throw error;
    }
  }
};

if (require.main === module) {
  const connectDB = require("../../config/db");
  connectDB().then(() => generateLikes(20000)).then(() => process.exit(0));
}

module.exports = generateLikes;
