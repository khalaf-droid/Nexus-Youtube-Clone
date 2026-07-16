const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const Comment = require("../models/comment.model");
const Video = require("../models/video.model");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError, logProgress } = require("./helpers/logger");
const { getRandomElements, getRandomDate } = require("./helpers/random");

const generateComments = async (count = 5000) => {
  logInfo(`Preparing to seed ${count} Comments...`);
  
  const users = await User.find({}).select("_id").lean();
  const videos = await Video.find({}).select("_id createdAt").lean();
  
  if (users.length === 0 || videos.length === 0) {
    throw new Error("Missing users or videos. Please seed them first.");
  }

  const topLevelCount = Math.floor(count * 0.8);
  const repliesCount = count - topLevelCount;

  const topLevelComments = [];
  
  for (let i = 0; i < topLevelCount; i++) {
    const video = getRandomElements(videos, 1)[0];
    const owner = getRandomElements(users, 1)[0];
    const createdAt = getRandomDate(new Date(video.createdAt), new Date());

    topLevelComments.push({
      _id: new mongoose.Types.ObjectId(), // pre-generate ID so replies can reference them before insertion
      content: faker.lorem.sentences({ min: 1, max: 3 }),
      video: video._id,
      owner: owner._id,
      createdAt,
      updatedAt: createdAt
    });

    if ((i + 1) % 500 === 0) logProgress(`Prepared ${i + 1} / ${count} Comments`);
  }

  const replies = [];
  for (let i = 0; i < repliesCount; i++) {
    const parentComment = getRandomElements(topLevelComments, 1)[0];
    const owner = getRandomElements(users, 1)[0];
    const createdAt = getRandomDate(new Date(parentComment.createdAt), new Date());

    replies.push({
      content: faker.lorem.sentences({ min: 1, max: 2 }),
      video: parentComment.video,
      owner: owner._id,
      parentComment: parentComment._id,
      createdAt,
      updatedAt: createdAt
    });

    if ((topLevelCount + i + 1) % 500 === 0) logProgress(`Prepared ${topLevelCount + i + 1} / ${count} Comments`);
  }

  console.log(); // Newline

  const allComments = [...topLevelComments, ...replies];

  try {
    logInfo("Inserting comments into database (this might take a moment)...");
    // Bulk write is better for 5000 docs
    await Comment.insertMany(allComments, { ordered: false });
    logSuccess(`${count} Comments seeded successfully!`);
  } catch (error) {
    logError("Error seeding comments: " + error.message);
    throw error;
  }
};

if (require.main === module) {
  const connectDB = require("../../config/db");
  connectDB().then(() => generateComments(5000)).then(() => process.exit(0));
}

module.exports = generateComments;
