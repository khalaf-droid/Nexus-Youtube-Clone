const appConfig = require("../config/appConfig");
const cloudinary = require("cloudinary").v2;
const logger = require("./logger");
const fs = require("fs");

//Configure cloudinary
cloudinary.config({
  cloud_name: appConfig.cloudinary.cloudName,
  api_key: appConfig.cloudinary.apiKey,
  api_secret: appConfig.cloudinary.apiSecret,
});

//Upload media to cloudinary
const uploadToCloudinary = async (localFilePath, folder) => {
  try {
    if (!localFilePath) return null;
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder,
      resource_type: "auto",
    });
    return result;
  } catch (error) {
    logger.error("Error uploading to cloudinary: " + (error.message || error));
    throw new Error("Failed to upload media to cloudinary");
  } finally {
    if (localFilePath) {
      try {
        await fs.promises.access(localFilePath);
        await fs.promises.unlink(localFilePath);
      } catch (err) {
        if (err.code !== "ENOENT") {
          logger.error("Failed to delete local file after upload: " + err.message);
        }
      }
    }
  }
};
//Delete media from cloudinary
const deleteFromCloudinary = async (publicId, resourceType = "image") => {
  try {
    if (!publicId) return null;
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return result;
  } catch (error) {
    logger.error("Error deleting from cloudinary: " + (error.message || error));
    throw new Error("Failed to delete media from cloudinary");
  }
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
};
