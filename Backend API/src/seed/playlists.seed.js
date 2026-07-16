const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const Playlist = require("../models/playlist.model");
const Video = require("../models/video.model");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError, logProgress } = require("./helpers/logger");
const { getRandomElements, getRandomBoolean, getRandomInt } = require("./helpers/random");

const generatePlaylists = async (count = 200) => {
  logInfo(`Preparing to seed ${count} Playlists...`);
  
  const users = await User.find({}).select("_id").lean();
  const videos = await Video.find({}).select("_id").lean();
  
  if (users.length === 0 || videos.length === 0) {
    throw new Error("Missing users or videos.");
  }

  const playlists = [];
  
  for (let i = 0; i < count; i++) {
    const numVideos = getRandomInt(1, 20);
    const selectedVideos = getRandomElements(videos, numVideos).map(v => v._id);
    const owner = getRandomElements(users, 1)[0]._id;

    playlists.push({
      name: faker.lorem.words({ min: 2, max: 6 }),
      description: faker.lorem.paragraph(),
      videos: selectedVideos,
      owner,
      isPublic: getRandomBoolean()
    });

    if ((i + 1) % 20 === 0) logProgress(`Prepared ${i + 1} / ${count} Playlists`);
  }

  console.log(); // Newline

  try {
    logInfo("Inserting playlists into database...");
    await Playlist.insertMany(playlists, { ordered: false });
    logSuccess(`${count} Playlists seeded successfully!`);
  } catch (error) {
    logError("Error seeding playlists: " + error.message);
    throw error;
  }
};

if (require.main === module) {
  const connectDB = require("../../config/db");
  connectDB().then(() => generatePlaylists(200)).then(() => process.exit(0));
}

module.exports = generatePlaylists;
