const fs = require("fs");
const path = require("path");
const { uploadToCloudinary } = require("../../utils/cloudinary");
const { faker } = require("@faker-js/faker");
const { logError } = require("./logger");

const ASSETS_DIR = path.join(__dirname, "../assets");

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Ensure directories exist
ensureDir(path.join(ASSETS_DIR, "avatars"));
ensureDir(path.join(ASSETS_DIR, "covers"));
ensureDir(path.join(ASSETS_DIR, "thumbnails"));
ensureDir(path.join(ASSETS_DIR, "videos"));

const getLocalFileIfExists = (folder) => {
  const folderPath = path.join(ASSETS_DIR, folder);
  if (fs.existsSync(folderPath)) {
    const files = fs.readdirSync(folderPath).filter(f => fs.statSync(path.join(folderPath, f)).isFile());
    if (files.length > 0) {
      const randomFile = files[Math.floor(Math.random() * files.length)];
      return path.join(folderPath, randomFile);
    }
  }
  return null;
};

// For fast seeding, Cloudinary allows URL uploads.
// If a local file exists, we upload it using the project's upload helper.
// Since the project's upload helper unlinks the local file, we must COPY the local file to a temp path first!
// Otherwise, the seeder will delete the asset file!
const uploadSeedAsset = async (type, folder) => {
  try {
    const localFile = getLocalFileIfExists(type);
    
    if (localFile) {
      // Create a temporary copy since uploadToCloudinary deletes the source file
      const tempFile = path.join(ASSETS_DIR, `temp_${Date.now()}_${path.basename(localFile)}`);
      fs.copyFileSync(localFile, tempFile);
      
      const result = await uploadToCloudinary(tempFile, folder);
      if (result) {
        return {
          public_id: result.public_id,
          url: result.secure_url
        };
      }
    }
  } catch (error) {
    logError(`Failed to upload local asset for ${type}: ${error.message}`);
  }

  // Fallbacks if no local file or upload failed
  if (type === "avatars") {
    return {
      public_id: `seed_avatar_${Date.now()}`,
      url: faker.image.avatar()
    };
  }
  if (type === "covers") {
    return {
      public_id: `seed_cover_${Date.now()}`,
      url: faker.image.url({ width: 1200, height: 400 })
    };
  }
  if (type === "thumbnails") {
    return {
      public_id: `seed_thumbnail_${Date.now()}`,
      url: faker.image.url({ width: 1280, height: 720 })
    };
  }
  if (type === "videos") {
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
    // Fake video URL if no real video is provided
    return {
      public_id: `seed_video_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      url: `${selectedUrl}?seed=${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      duration: Math.floor(Math.random() * 600) + 60
    };
  }

  return { public_id: "", url: "" };
};

module.exports = {
  uploadSeedAsset,
  ensureDir
};
