const mongoose = require("mongoose");
const User = require("../models/user.model");
const Video = require("../models/video.model");
const Comment = require("../models/comment.model");
const Like = require("../models/like.model");
const Subscription = require("../models/subscription.model");
const Playlist = require("../models/playlist.model");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// ─── GET /api/v1/admin/analytics/overview ─────────────────────────────────────
// @Desc: Platform-wide analytics overview
// @Access: Admin only
const getPlatformOverview = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOf30DaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const startOf7DaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    newUsersToday,
    newUsersThisMonth,
    totalVideos,
    newVideosToday,
    publishedVideos,
    totalComments,
    totalLikes,
    totalSubscriptions,
    totalPlaylists,
    bannedUsers,
    suspendedUsers,
    adminUsers,
    verifiedUsers,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ createdAt: { $gte: startOfToday } }),
    User.countDocuments({ createdAt: { $gte: startOf30DaysAgo } }),
    Video.countDocuments({}),
    Video.countDocuments({ createdAt: { $gte: startOfToday } }),
    Video.countDocuments({ isPublished: true }),
    Comment.countDocuments({}),
    Like.countDocuments({}),
    Subscription.countDocuments({}),
    Playlist.countDocuments({}),
    User.countDocuments({ isBanned: true }),
    User.countDocuments({ isSuspended: true }),
    User.countDocuments({ isAdmin: true }),
    User.countDocuments({ isVerified: true }),
  ]);

  // Total views across all videos
  const viewsAgg = await Video.aggregate([
    { $group: { _id: null, totalViews: { $sum: "$views" }, totalShares: { $sum: "$shares" } } },
  ]);
  const totalViews = viewsAgg[0]?.totalViews || 0;
  const totalShares = viewsAgg[0]?.totalShares || 0;

  // Active users (users with at least 1 video or 1 comment)
  const activeUserIds = await Video.distinct("owner");
  const activeUsers = activeUserIds.length;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        users: {
          total: totalUsers,
          newToday: newUsersToday,
          newThisMonth: newUsersThisMonth,
          active: activeUsers,
          banned: bannedUsers,
          suspended: suspendedUsers,
          admins: adminUsers,
          verified: verifiedUsers,
        },
        videos: {
          total: totalVideos,
          newToday: newVideosToday,
          published: publishedVideos,
          unpublished: totalVideos - publishedVideos,
          totalViews,
          totalShares,
        },
        engagement: {
          comments: totalComments,
          likes: totalLikes,
          subscriptions: totalSubscriptions,
          playlists: totalPlaylists,
        },
      },
      "Platform overview fetched successfully"
    )
  );
});

// ─── GET /api/v1/admin/analytics/growth ───────────────────────────────────────
// @Desc: Daily user and video growth over the past N days
// @Access: Admin only
const getGrowthData = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;
  const numDays = Math.min(Math.max(Number(days) || 30, 1), 365);
  const startDate = new Date(Date.now() - numDays * 24 * 60 * 60 * 1000);

  // Daily user registrations
  const userGrowth = await User.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        date: {
          $dateFromParts: {
            year: "$_id.year",
            month: "$_id.month",
            day: "$_id.day",
          },
        },
        count: 1,
      },
    },
    { $sort: { date: 1 } },
  ]);

  // Daily video uploads
  const videoGrowth = await Video.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        date: {
          $dateFromParts: {
            year: "$_id.year",
            month: "$_id.month",
            day: "$_id.day",
          },
        },
        count: 1,
      },
    },
    { $sort: { date: 1 } },
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { userGrowth, videoGrowth, days: numDays },
      "Growth data fetched successfully"
    )
  );
});

// ─── GET /api/v1/admin/analytics/top-creators ─────────────────────────────────
// @Desc: Top creators by subscriber count
// @Access: Admin only
const getTopCreators = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const topCreators = await Subscription.aggregate([
    { $group: { _id: "$channel", subscriberCount: { $sum: 1 } } },
    { $sort: { subscriberCount: -1 } },
    { $limit: Number(limit) },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "channel",
        pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1, isVerified: 1, isAdmin: 1 } }],
      },
    },
    { $addFields: { channel: { $first: "$channel" } } },
    {
      $lookup: {
        from: "videos",
        localField: "_id",
        foreignField: "owner",
        as: "videos",
        pipeline: [{ $count: "count" }],
      },
    },
    {
      $addFields: {
        videoCount: { $ifNull: [{ $first: "$videos.count" }, 0] },
      },
    },
    { $unset: "videos" },
  ]);

  return res.status(200).json(
    new ApiResponse(200, topCreators, "Top creators fetched successfully")
  );
});

// ─── GET /api/v1/admin/analytics/most-viewed ──────────────────────────────────
// @Desc: Most viewed videos
// @Access: Admin only
const getMostViewedVideos = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const videos = await Video.find({ isPublished: true })
    .sort({ views: -1 })
    .limit(Number(limit))
    .populate("owner", "username fullName avatar")
    .lean();

  return res.status(200).json(
    new ApiResponse(200, videos, "Most viewed videos fetched successfully")
  );
});

// ─── GET /api/v1/admin/analytics/categories ───────────────────────────────────
// @Desc: Video distribution by category
// @Access: Admin only
const getCategoryStats = asyncHandler(async (req, res) => {
  const stats = await Video.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 }, totalViews: { $sum: "$views" } } },
    { $sort: { count: -1 } },
  ]);

  return res.status(200).json(
    new ApiResponse(200, stats, "Category stats fetched successfully")
  );
});

module.exports = {
  getPlatformOverview,
  getGrowthData,
  getTopCreators,
  getMostViewedVideos,
  getCategoryStats,
};
