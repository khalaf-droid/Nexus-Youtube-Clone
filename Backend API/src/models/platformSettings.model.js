const mongoose = require("mongoose");

// Platform-wide settings stored as a singleton document
const platformSettingsSchema = new mongoose.Schema(
  {
    // Singleton identifier
    _id: {
      type: String,
      default: "platform",
    },
    // Registration settings
    allowRegistration: {
      type: Boolean,
      default: true,
    },
    requireEmailVerification: {
      type: Boolean,
      default: false,
    },
    // Maintenance mode
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    maintenanceMessage: {
      type: String,
      default: "The platform is currently under maintenance. Please try again later.",
    },
    // Upload limits
    maxVideoSizeMb: {
      type: Number,
      default: 500, // 500 MB
    },
    maxThumbnailSizeMb: {
      type: Number,
      default: 5, // 5 MB
    },
    allowedVideoTypes: {
      type: [String],
      default: ["mp4", "webm", "avi", "mov", "mkv"],
    },
    allowedImageTypes: {
      type: [String],
      default: ["jpg", "jpeg", "png", "webp", "gif"],
    },
    // Content limits
    maxVideoTitleLength: {
      type: Number,
      default: 100,
    },
    maxVideoDescriptionLength: {
      type: Number,
      default: 5000,
    },
    maxCommentLength: {
      type: Number,
      default: 2000,
    },
    // Rate limiting overrides
    apiRateLimitPerMinute: {
      type: Number,
      default: 100,
    },
    // Feature flags
    commentsEnabled: {
      type: Boolean,
      default: true,
    },
    likesEnabled: {
      type: Boolean,
      default: true,
    },
    sharingEnabled: {
      type: Boolean,
      default: true,
    },
    playlistsEnabled: {
      type: Boolean,
      default: true,
    },
    // Platform info
    platformName: {
      type: String,
      default: "Nexus",
    },
    platformTagline: {
      type: String,
      default: "Share your world",
    },
    // Email settings (metadata only, not used for actual sending without email service)
    supportEmail: {
      type: String,
      default: "support@nexus.com",
    },
    // Cloudinary settings
    cloudinaryEnabled: {
      type: Boolean,
      default: true,
    },
    // Last updated by
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
    _id: false, // We manage the _id manually as "platform"
  }
);

const PlatformSettings = mongoose.model("PlatformSettings", platformSettingsSchema);

// Utility to get or create the singleton settings document
PlatformSettings.getSettings = async function () {
  let settings = await this.findById("platform");
  if (!settings) {
    settings = await this.create({ _id: "platform" });
  }
  return settings;
};

module.exports = PlatformSettings;
