const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const Video = require("../models/video.model");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError, logProgress } = require("./helpers/logger");
const { uploadSeedAsset } = require("./helpers/uploadAssets");
const { getRandomInt, getRandomBoolean, getRandomElements, getRandomDate } = require("./helpers/random");

const generateVideos = async (count = 500) => {
  logInfo(`Preparing to seed ${count} Videos...`);
  
  const users = await User.find({}).select("_id").lean();
  if (users.length === 0) {
    throw new Error("No users found. Please seed users first.");
  }

  const videos = [];
  const categories = ["Music", "Gaming", "Education", "Entertainment", "Tech", "Vlogs", "News", "Sports"];
  const videoTags = ["javascript", "react", "nodejs", "funny", "tutorial", "live", "review", "unboxing", "tips", "tricks", "daily", "workout"];

  for (let i = 0; i < count; i++) {
    // Generate dates: created somewhere in the past year
    const createdAt = getRandomDate(new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), new Date());
    const sampleVideoUrls = [
      "https://res.cloudinary.com/demo/video/upload/v1642701446/dog.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/elephants.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/sea_turtle.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/kitten_fighting.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/snow_horses.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/soaring_seagull.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/snow_deer.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/rafting.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/ski_jump.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/bmx.mp4",
      "https://res.cloudinary.com/demo/video/upload/v1642701446/rooster.mp4",
      "https://www.w3schools.com/html/mov_bbb.mp4"
    ];
    const selectedUrl = sampleVideoUrls[Math.floor(Math.random() * sampleVideoUrls.length)];
    let videoFile = {
      public_id: `seed_video_${Date.now()}_${i}`,
      url: selectedUrl.includes("w3schools") ? selectedUrl : `${selectedUrl}?seed=${Date.now()}_${i}`
    };
    let thumbnail = {
      public_id: `seed_thumbnail_${Date.now()}_${i}`,
      url: faker.image.url({ width: 1280, height: 720 })
    };
    let duration = getRandomInt(60, 1800); // 1 min to 30 mins

    // Upload via cloudinary helper for the first few to test integration
    if (i < 3) {
      const vidAsset = await uploadSeedAsset("videos", "youtube/videos");
      if (vidAsset.url) {
        videoFile = { public_id: vidAsset.public_id, url: vidAsset.url };
        duration = vidAsset.duration || duration;
      }
      
      const thumbAsset = await uploadSeedAsset("thumbnails", "youtube/thumbnails");
      if (thumbAsset.url) {
        thumbnail = { public_id: thumbAsset.public_id, url: thumbAsset.url };
      }
    }

    const video = {
      videoFile,
      title: faker.lorem.words({ min: 3, max: 10 }),
      description: faker.lorem.paragraphs(2),
      duration,
      views: getRandomInt(0, 1000000),
      likes: getRandomInt(0, 50000),
      shares: getRandomInt(0, 5000),
      isPublished: getRandomBoolean(),
      owner: getRandomElements(users, 1)[0]._id,
      category: getRandomElements(categories, 1)[0],
      tags: getRandomElements(videoTags, getRandomInt(2, 6)),
      createdAt,
      updatedAt: createdAt
    };

    videos.push(video);

    if ((i + 1) % 50 === 0) {
      logProgress(`Prepared ${i + 1} / ${count} Videos`);
    }
  }
  
  console.log(); // Newline

  try {
    logInfo("Inserting videos into database...");
    await Video.insertMany(videos, { ordered: false });
    logSuccess(`${count} Videos seeded successfully!`);
  } catch (error) {
    logError("Error seeding videos: " + error.message);
    throw error;
  }
};

if (require.main === module) {
  const connectDB = require("../../config/db");
  connectDB().then(() => generateVideos(500)).then(() => process.exit(0));
}

module.exports = generateVideos;
