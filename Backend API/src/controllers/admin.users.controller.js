const mongoose = require("mongoose");
const User = require("../models/user.model");
const Video = require("../models/video.model");
const Subscription = require("../models/subscription.model");
const AuditLog = require("../models/auditLog.model");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// ─── Audit Log Helper ─────────────────────────────────────────────────────────
const createAuditLog = async (req, action, targetId, targetType, description, metadata = {}) => {
  try {
    await AuditLog.create({
      admin: req.user._id,
      action,
      targetId,
      targetType,
      description,
      metadata,
      ipAddress: req.ip || req.connection?.remoteAddress || "",
      userAgent: req.headers["user-agent"] || "",
    });
  } catch (err) {
    // Non-blocking — audit log failure should not break the main action
    console.error("Audit log creation failed:", err.message);
  }
};

// ─── GET /api/v1/admin/users ───────────────────────────────────────────────────
// @Desc: Get all users with search, filter, sort, and pagination
// @Access: Admin only
const getAllUsers = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    search = "",
    isAdmin,
    isSuspended,
    isBanned,
    isVerified,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;

  const matchStage = {};

  // Search by username, email, or fullName
  if (search) {
    matchStage.$or = [
      { username: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { fullName: { $regex: search, $options: "i" } },
    ];
  }

  // Status filters
  if (isAdmin !== undefined) matchStage.isAdmin = isAdmin === "true";
  if (isSuspended !== undefined) matchStage.isSuspended = isSuspended === "true";
  if (isBanned !== undefined) matchStage.isBanned = isBanned === "true";
  if (isVerified !== undefined) matchStage.isVerified = isVerified === "true";

  const totalCount = await User.countDocuments(matchStage);

  const users = await User.find(matchStage)
    .select("-password -refreshToken -refreshPasswordToken -resetPasswordExpiry")
    .sort({ [sortBy]: sortType === "asc" ? 1 : -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .lean();

  // Attach video count for each user
  const userIds = users.map((u) => u._id);
  const videoCounts = await Video.aggregate([
    { $match: { owner: { $in: userIds } } },
    { $group: { _id: "$owner", count: { $sum: 1 } } },
  ]);
  const videoCountMap = {};
  videoCounts.forEach((v) => {
    videoCountMap[v._id.toString()] = v.count;
  });

  // Attach subscriber count for each user
  const subCounts = await Subscription.aggregate([
    { $match: { channel: { $in: userIds } } },
    { $group: { _id: "$channel", count: { $sum: 1 } } },
  ]);
  const subCountMap = {};
  subCounts.forEach((s) => {
    subCountMap[s._id.toString()] = s.count;
  });

  const enrichedUsers = users.map((u) => ({
    ...u,
    videoCount: videoCountMap[u._id.toString()] || 0,
    subscriberCount: subCountMap[u._id.toString()] || 0,
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        users: enrichedUsers,
        totalCount,
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit)),
      },
      "Users fetched successfully"
    )
  );
});

// ─── GET /api/v1/admin/users/:userId ──────────────────────────────────────────
// @Desc: Get single user detail with full stats
// @Access: Admin only
const getUserById = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const user = await User.findById(userId)
    .select("-password -refreshToken -refreshPasswordToken -resetPasswordExpiry")
    .lean();

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Gather stats
  const [videoCount, subscriberCount, subscriptionCount] = await Promise.all([
    Video.countDocuments({ owner: userId }),
    Subscription.countDocuments({ channel: userId }),
    Subscription.countDocuments({ subscriber: userId }),
  ]);

  // Total views on this user's videos
  const viewsAgg = await Video.aggregate([
    { $match: { owner: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: null, totalViews: { $sum: "$views" } } },
  ]);
  const totalViews = viewsAgg[0]?.totalViews || 0;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...user,
        stats: {
          videoCount,
          subscriberCount,
          subscriptionCount,
          totalViews,
        },
      },
      "User fetched successfully"
    )
  );
});

// ─── PATCH /api/v1/admin/users/:userId/suspend ────────────────────────────────
// @Desc: Suspend a user account
// @Access: Admin only
const suspendUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { reason = "" } = req.body;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  // Cannot suspend another admin
  const target = await User.findById(userId);
  if (!target) throw new ApiError(404, "User not found");
  if (target.isAdmin) throw new ApiError(403, "Cannot suspend an admin user");
  if (userId === req.user._id.toString()) throw new ApiError(403, "Cannot suspend yourself");

  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        isSuspended: true,
        suspendedAt: new Date(),
        suspendReason: reason,
        // Invalidate refresh token to force logout
        refreshToken: null,
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  await createAuditLog(req, "user.suspend", userId, "User", `Suspended user: ${user.username}`, { reason });

  const Notification = require("../models/notification.model");
  await Notification.create({
    recipient: userId,
    sender: req.user._id,
    type: "SYSTEM",
    content: `Your account has been suspended by an administrator. Reason: ${reason}`
  });

  return res.status(200).json(new ApiResponse(200, user, "User suspended successfully"));
});

// ─── PATCH /api/v1/admin/users/:userId/unsuspend ─────────────────────────────
// @Desc: Lift a suspension
// @Access: Admin only
const unsuspendUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) throw new ApiError(400, "Invalid user ID");

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isSuspended: false, suspendedAt: null, suspendReason: "" } },
    { new: true }
  ).select("-password -refreshToken");

  if (!user) throw new ApiError(404, "User not found");

  await createAuditLog(req, "user.ban", userId, "User", `Unsuspended user: ${user.username}`, {});

  return res.status(200).json(new ApiResponse(200, user, "User unsuspended successfully"));
});

// ─── PATCH /api/v1/admin/users/:userId/ban ────────────────────────────────────
// @Desc: Permanently ban a user
// @Access: Admin only
const banUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { reason = "" } = req.body;

  if (!mongoose.Types.ObjectId.isValid(userId)) throw new ApiError(400, "Invalid user ID");

  const target = await User.findById(userId);
  if (!target) throw new ApiError(404, "User not found");
  if (target.isAdmin) throw new ApiError(403, "Cannot ban an admin user");
  if (userId === req.user._id.toString()) throw new ApiError(403, "Cannot ban yourself");

  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        isBanned: true,
        isSuspended: false,
        banReason: reason,
        refreshToken: null,
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  await createAuditLog(req, "user.ban", userId, "User", `Banned user: ${user.username}`, { reason });

  return res.status(200).json(new ApiResponse(200, user, "User banned successfully"));
});

// ─── PATCH /api/v1/admin/users/:userId/unban ─────────────────────────────────
// @Desc: Unban a user
// @Access: Admin only
const unbanUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) throw new ApiError(400, "Invalid user ID");

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isBanned: false, banReason: "" } },
    { new: true }
  ).select("-password -refreshToken");

  if (!user) throw new ApiError(404, "User not found");

  await createAuditLog(req, "user.unban", userId, "User", `Unbanned user: ${user.username}`, {});

  return res.status(200).json(new ApiResponse(200, user, "User unbanned successfully"));
});

// ─── DELETE /api/v1/admin/users/:userId ──────────────────────────────────────
// @Desc: Permanently delete a user and their content
// @Access: Admin only
const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) throw new ApiError(400, "Invalid user ID");

  const target = await User.findById(userId);
  if (!target) throw new ApiError(404, "User not found");
  if (target.isAdmin) throw new ApiError(403, "Cannot delete an admin user");
  if (userId === req.user._id.toString()) throw new ApiError(403, "Cannot delete yourself");

  // Delete user's videos (not cleaning Cloudinary — separate maintenance job)
  await Video.deleteMany({ owner: userId });

  // Delete subscriptions
  const Comment = require("../models/comment.model");
  const Like = require("../models/like.model");
  const Notification = require("../models/notification.model");
  const Playlist = require("../models/playlist.model");

  await Promise.all([
    Subscription.deleteMany({ $or: [{ subscriber: userId }, { channel: userId }] }),
    Comment.deleteMany({ owner: userId }),
    Like.deleteMany({ likedBy: userId }),
    Notification.deleteMany({ $or: [{ recipient: userId }, { sender: userId }] }),
    Playlist.deleteMany({ owner: userId }),
  ]);

  await User.findByIdAndDelete(userId);

  await createAuditLog(req, "user.delete", userId, "User", `Deleted user: ${target.username}`, {
    username: target.username,
    email: target.email,
  });

  return res.status(200).json(new ApiResponse(200, {}, "User deleted successfully"));
});

// ─── PATCH /api/v1/admin/users/:userId/promote ───────────────────────────────
// @Desc: Promote user to admin
// @Access: Admin only
const promoteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) throw new ApiError(400, "Invalid user ID");

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isAdmin: true } },
    { new: true }
  ).select("-password -refreshToken");

  if (!user) throw new ApiError(404, "User not found");

  await createAuditLog(req, "user.promote", userId, "User", `Promoted user to admin: ${user.username}`, {});

  return res.status(200).json(new ApiResponse(200, user, "User promoted to admin successfully"));
});

// ─── PATCH /api/v1/admin/users/:userId/demote ────────────────────────────────
// @Desc: Demote admin to regular user
// @Access: Admin only
const demoteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) throw new ApiError(400, "Invalid user ID");
  if (userId === req.user._id.toString()) throw new ApiError(403, "Cannot demote yourself");

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isAdmin: false } },
    { new: true }
  ).select("-password -refreshToken");

  if (!user) throw new ApiError(404, "User not found");

  await createAuditLog(req, "user.demote", userId, "User", `Demoted admin: ${user.username}`, {});

  return res.status(200).json(new ApiResponse(200, user, "User demoted successfully"));
});

// ─── PATCH /api/v1/admin/users/:userId/verify ────────────────────────────────
// @Desc: Verify a user's account
// @Access: Admin only
const verifyUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) throw new ApiError(400, "Invalid user ID");

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isVerified: true } },
    { new: true }
  ).select("-password -refreshToken");

  if (!user) throw new ApiError(404, "User not found");

  await createAuditLog(req, "user.verify", userId, "User", `Verified user: ${user.username}`, {});

  return res.status(200).json(new ApiResponse(200, user, "User verified successfully"));
});

// ─── POST /api/v1/admin/users/:userId/reset-password ─────────────────────────
// @Desc: Admin force-reset a user's password
// @Access: Admin only
const adminResetPassword = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { newPassword } = req.body;

  if (!mongoose.Types.ObjectId.isValid(userId)) throw new ApiError(400, "Invalid user ID");
  if (!newPassword || newPassword.length < 8) {
    throw new ApiError(400, "New password must be at least 8 characters");
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  user.password = newPassword;
  user.refreshToken = null; // Invalidate all sessions
  await user.save({ validateBeforeSave: false });

  await createAuditLog(req, "user.reset_password", userId, "User", `Reset password for user: ${user.username}`, {});

  return res.status(200).json(new ApiResponse(200, {}, "Password reset successfully"));
});

module.exports = {
  createAuditLog,
  getAllUsers,
  getUserById,
  suspendUser,
  unsuspendUser,
  banUser,
  unbanUser,
  deleteUser,
  promoteUser,
  demoteUser,
  verifyUser,
  adminResetPassword,
};
