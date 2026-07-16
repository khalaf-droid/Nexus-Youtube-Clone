const PlatformSettings = require("../models/platformSettings.model");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { createAuditLog } = require("./admin.users.controller");

// ─── GET /api/v1/admin/settings ───────────────────────────────────────────────
// @Desc: Get current platform settings
// @Access: Admin only
const getSettings = asyncHandler(async (req, res) => {
  const settings = await PlatformSettings.getSettings();

  return res.status(200).json(
    new ApiResponse(200, settings, "Settings fetched successfully")
  );
});

// ─── PATCH /api/v1/admin/settings ─────────────────────────────────────────────
// @Desc: Update platform settings (partial update)
// @Access: Admin only
const updateSettings = asyncHandler(async (req, res) => {
  const allowedFields = [
    "allowRegistration",
    "requireEmailVerification",
    "maintenanceMode",
    "maintenanceMessage",
    "maxVideoSizeMb",
    "maxThumbnailSizeMb",
    "allowedVideoTypes",
    "allowedImageTypes",
    "maxVideoTitleLength",
    "maxVideoDescriptionLength",
    "maxCommentLength",
    "apiRateLimitPerMinute",
    "commentsEnabled",
    "likesEnabled",
    "sharingEnabled",
    "playlistsEnabled",
    "platformName",
    "platformTagline",
    "supportEmail",
    "cloudinaryEnabled",
  ];

  // Filter only allowed fields
  const updateData = {};
  for (const key of allowedFields) {
    if (req.body[key] !== undefined) {
      updateData[key] = req.body[key];
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw new ApiError(400, "No valid fields to update");
  }

  // Validate numeric fields
  if (updateData.maxVideoSizeMb !== undefined && (Number(updateData.maxVideoSizeMb) < 1 || Number(updateData.maxVideoSizeMb) > 10000)) {
    throw new ApiError(400, "maxVideoSizeMb must be between 1 and 10000");
  }
  if (updateData.maxThumbnailSizeMb !== undefined && (Number(updateData.maxThumbnailSizeMb) < 1 || Number(updateData.maxThumbnailSizeMb) > 100)) {
    throw new ApiError(400, "maxThumbnailSizeMb must be between 1 and 100");
  }

  updateData.lastUpdatedBy = req.user._id;

  const settings = await PlatformSettings.findByIdAndUpdate(
    "platform",
    { $set: updateData },
    { new: true, upsert: true }
  );

  await createAuditLog(
    req,
    "settings.update",
    "platform",
    "Settings",
    "Admin updated platform settings",
    { updatedFields: Object.keys(updateData) }
  );

  return res.status(200).json(
    new ApiResponse(200, settings, "Settings updated successfully")
  );
});

module.exports = {
  getSettings,
  updateSettings,
};
