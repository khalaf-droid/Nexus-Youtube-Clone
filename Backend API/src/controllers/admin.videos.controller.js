const mongoose = require("mongoose");
const Video = require("../models/video.model");
const Like = require("../models/like.model");
const Comment = require("../models/comment.model");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { createAuditLog } = require("./admin.users.controller");
const { deleteFromCloudinary } = require("../utils/cloudinary");

// ─── GET /api/v1/admin/videos ─────────────────────────────────────────────────
// @Desc: Get all videos (including unpublished) with search, filter, pagination
// @Access: Admin only
const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    search = "",
    isPublished,
    isFeatured,
    category,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;

  const matchStage = {};

  if (search) {
    matchStage.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { tags: { $in: [new RegExp(search, "i")] } },
    ];
  }

  if (isPublished !== undefined) matchStage.isPublished = isPublished === "true";
  if (isFeatured !== undefined) matchStage.isFeatured = isFeatured === "true";
  if (category) matchStage.category = category;

  const totalCount = await Video.countDocuments(matchStage);

  const pipeline = [
    { $match: matchStage },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner",
        pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1, isAdmin: 1 } }],
      },
    },
    { $addFields: { owner: { $first: "$owner" } } },
    {
      $lookup: {
        from: "comments",
        localField: "_id",
        foreignField: "video",
        as: "commentsData",
        pipeline: [{ $count: "count" }],
      },
    },
    {
      $addFields: {
        commentCount: { $ifNull: [{ $first: "$commentsData.count" }, 0] },
      },
    },
    { $unset: "commentsData" },
    { $sort: { [sortBy]: sortType === "asc" ? 1 : -1 } },
    { $skip: (Number(page) - 1) * Number(limit) },
    { $limit: Number(limit) },
  ];

  const videos = await Video.aggregate(pipeline);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        totalCount,
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit)),
      },
      "Videos fetched successfully"
    )
  );
});

// ─── DELETE /api/v1/admin/videos/:videoId ─────────────────────────────────────
// @Desc: Admin delete any video (with Cloudinary cleanup)
// @Access: Admin only
const adminDeleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(videoId)) throw new ApiError(400, "Invalid video ID");

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  // Delete from Cloudinary
  if (video.videoFile?.public_id) {
    await deleteFromCloudinary(video.videoFile.public_id, "video");
  }
  if (video.thumbnail?.public_id) {
    await deleteFromCloudinary(video.thumbnail.public_id);
  }

  // Delete comments and likes for this video
  await Promise.all([
    Comment.deleteMany({ video: videoId }),
    Like.deleteMany({ video: videoId }),
    Video.findByIdAndDelete(videoId),
  ]);

  await createAuditLog(
    req,
    "video.delete",
    videoId,
    "Video",
    `Admin deleted video: ${video.title}`,
    { title: video.title, owner: video.owner }
  );

  return res.status(200).json(new ApiResponse(200, {}, "Video deleted successfully"));
});

// ─── PATCH /api/v1/admin/videos/:videoId/force-private ────────────────────────
// @Desc: Force a video to private/unpublished
// @Access: Admin only
const forcePrivateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(videoId)) throw new ApiError(400, "Invalid video ID");

  const video = await Video.findByIdAndUpdate(
    videoId,
    { $set: { isPublished: false } },
    { new: true }
  ).populate("owner", "username fullName avatar");

  if (!video) throw new ApiError(404, "Video not found");

  await createAuditLog(
    req,
    "video.force_private",
    videoId,
    "Video",
    `Admin forced video private: ${video.title}`,
    { title: video.title, owner: video.owner?._id }
  );

  return res.status(200).json(new ApiResponse(200, video, "Video forced to private successfully"));
});

// ─── PATCH /api/v1/admin/videos/:videoId/force-public ─────────────────────────
// @Desc: Force a video to published/public
// @Access: Admin only
const forcePublicVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(videoId)) throw new ApiError(400, "Invalid video ID");

  const video = await Video.findByIdAndUpdate(
    videoId,
    { $set: { isPublished: true } },
    { new: true }
  ).populate("owner", "username fullName avatar");

  if (!video) throw new ApiError(404, "Video not found");

  await createAuditLog(
    req,
    "video.force_public",
    videoId,
    "Video",
    `Admin forced video public: ${video.title}`,
    { title: video.title, owner: video.owner?._id }
  );

  return res.status(200).json(new ApiResponse(200, video, "Video forced to public successfully"));
});

// ─── PATCH /api/v1/admin/videos/:videoId/feature ──────────────────────────────
// @Desc: Toggle featured status of a video
// @Access: Admin only
const toggleFeatureVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(videoId)) throw new ApiError(400, "Invalid video ID");

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  const isFeatured = !video.isFeatured;

  const updatedVideo = await Video.findByIdAndUpdate(
    videoId,
    { $set: { isFeatured } },
    { new: true }
  ).populate("owner", "username fullName avatar");

  await createAuditLog(
    req,
    isFeatured ? "video.feature" : "video.unfeature",
    videoId,
    "Video",
    `Admin ${isFeatured ? "featured" : "unfeatured"} video: ${video.title}`,
    { title: video.title }
  );

  return res.status(200).json(
    new ApiResponse(200, updatedVideo, `Video ${isFeatured ? "featured" : "unfeatured"} successfully`)
  );
});

// ─── GET /api/v1/admin/videos/:videoId/stats ──────────────────────────────────
// @Desc: Get detailed statistics for a video
// @Access: Admin only
const getVideoStats = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(videoId)) throw new ApiError(400, "Invalid video ID");

  const video = await Video.findById(videoId).populate("owner", "username fullName avatar email");
  if (!video) throw new ApiError(404, "Video not found");

  const [commentCount, likeCount] = await Promise.all([
    Comment.countDocuments({ video: videoId }),
    Like.countDocuments({ video: videoId }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        video,
        stats: {
          views: video.views,
          likes: likeCount,
          comments: commentCount,
          shares: video.shares || 0,
        },
      },
      "Video stats fetched successfully"
    )
  );
});

module.exports = {
  getAllVideos,
  adminDeleteVideo,
  forcePrivateVideo,
  forcePublicVideo,
  toggleFeatureVideo,
  getVideoStats,
};
