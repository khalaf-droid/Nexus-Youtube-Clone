const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const connectDB = require("../config/db");
const Video = require("../models/video.model");
const User = require("../models/user.model");
const { logInfo, logSuccess, logError } = require("./helpers/logger");

const run = async () => {
  try {
    logInfo("Connecting to database...");
    await connectDB();
    logSuccess("Database connected.");

    // 1. Delete all thumbnails from videos
    logInfo("Removing thumbnails from all Video documents in the database...");
    const videoResult = await Video.updateMany(
      {},
      { $unset: { thumbnail: "" } }
    );
    logSuccess(`Successfully removed thumbnails from ${videoResult.modifiedCount} videos.`);

    // 2. Fix user photos (avatars and cover images) that are broken/placeholder
    logInfo("Fixing broken/messed-up user photos (avatars and cover images)...");
    const users = await User.find({});
    let fixedAvatars = 0;
    let fixedCovers = 0;

    for (const user of users) {
      let updated = false;

      // Check avatar URL
      const avatarUrl = user.avatar?.url;
      if (
        !avatarUrl ||
        avatarUrl.includes("via.placeholder") ||
        avatarUrl.includes("cloudflare-ipfs.com") ||
        avatarUrl.includes("githubusercontent.com") ||
        avatarUrl.includes("loremflickr.com") ||
        avatarUrl.includes("picsum.photos")
      ) {
        user.avatar = {
          public_id: `fixed_avatar_${user._id}`,
          url: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || user.username)}&background=f59e0b&color=ffffff&size=128&bold=true`
        };
        updated = true;
        fixedAvatars++;
      }

      // Check cover image
      const coverUrl = user.coverImage?.url;
      if (
        coverUrl &&
        (coverUrl.includes("via.placeholder") ||
         coverUrl.includes("cloudflare-ipfs.com") ||
         coverUrl.includes("githubusercontent.com") ||
         coverUrl.includes("loremflickr.com") ||
         coverUrl.includes("picsum.photos"))
      ) {
        // Replace with a beautiful abstract dark banner from Unsplash that fits the dark mode design
        user.coverImage = {
          public_id: `fixed_cover_${user._id}`,
          url: `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop`
        };
        updated = true;
        fixedCovers++;
      }

      if (updated) {
        await user.save();
      }
    }

    logSuccess(`Successfully fixed avatars for ${fixedAvatars} users.`);
    logSuccess(`Successfully fixed cover images for ${fixedCovers} users.`);

    logSuccess("Database clean-up and image fixing complete!");
    process.exit(0);
  } catch (error) {
    logError("Failed to complete cleanup script: " + error.stack);
    process.exit(1);
  }
};

run();
