const mongoose = require("mongoose");
const Comment = require("../models/comment.model");
const Like = require("../models/like.model");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { createAuditLog } = require("./admin.users.controller");

// ─── GET /api/v1/admin/comments ───────────────────────────────────────────────
// @Desc: Get all comments with search, filter, and pagination
// @Access: Admin only
const getAllComments = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    search = "",
    videoId,
    userId,
    isHidden,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;

  const matchStage = {};

  if (search) {
    matchStage.content = { $regex: search, $options: "i" };
  }
  if (videoId && mongoose.Types.ObjectId.isValid(videoId)) {
    matchStage.video = new mongoose.Types.ObjectId(videoId);
  }
  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    matchStage.owner = new mongoose.Types.ObjectId(userId);
  }
  if (isHidden !== undefined) {
    matchStage.isHidden = isHidden === "true";
  }

  const totalCount = await Comment.countDocuments(matchStage);

  const pipeline = [
    { $match: matchStage },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner",
        pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1 } }],
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "video",
        pipeline: [{ $project: { title: 1, thumbnail: 1 } }],
      },
    },
    {
      $addFields: {
        owner: { $first: "$owner" },
        video: { $first: "$video" },
      },
    },
    { $sort: { [sortBy]: sortType === "asc" ? 1 : -1 } },
    { $skip: (Number(page) - 1) * Number(limit) },
    { $limit: Number(limit) },
  ];

  const comments = await Comment.aggregate(pipeline);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        comments,
        totalCount,
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit)),
      },
      "Comments fetched successfully"
    )
  );
});

// ─── DELETE /api/v1/admin/comments/:commentId ─────────────────────────────────
// @Desc: Admin delete any comment and its replies
// @Access: Admin only
const adminDeleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(commentId)) throw new ApiError(400, "Invalid comment ID");

  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");

  // Delete comment, its replies, and likes on those
  const replyIds = await Comment.find({ parentComment: commentId }).distinct("_id");

  await Promise.all([
    Comment.deleteMany({ parentComment: commentId }),
    Like.deleteMany({ comment: { $in: [commentId, ...replyIds] } }),
    Comment.findByIdAndDelete(commentId),
  ]);

  await createAuditLog(
    req,
    "comment.delete",
    commentId,
    "Comment",
    `Admin deleted comment: "${comment.content.substring(0, 50)}..."`,
    { content: comment.content.substring(0, 200), videoId: comment.video }
  );

  return res.status(200).json(new ApiResponse(200, {}, "Comment deleted successfully"));
});

// ─── PATCH /api/v1/admin/comments/:commentId/hide ─────────────────────────────
// @Desc: Hide a comment (soft delete — comment still exists but is not visible)
// @Access: Admin only
const hideComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(commentId)) throw new ApiError(400, "Invalid comment ID");

  const comment = await Comment.findByIdAndUpdate(
    commentId,
    { $set: { isHidden: true } },
    { new: true }
  );

  if (!comment) throw new ApiError(404, "Comment not found");

  await createAuditLog(
    req,
    "comment.hide",
    commentId,
    "Comment",
    `Admin hid comment: "${comment.content.substring(0, 50)}..."`,
    {}
  );

  return res.status(200).json(new ApiResponse(200, comment, "Comment hidden successfully"));
});

// ─── PATCH /api/v1/admin/comments/:commentId/approve ──────────────────────────
// @Desc: Approve (un-hide) a comment
// @Access: Admin only
const approveComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(commentId)) throw new ApiError(400, "Invalid comment ID");

  const comment = await Comment.findByIdAndUpdate(
    commentId,
    { $set: { isHidden: false } },
    { new: true }
  );

  if (!comment) throw new ApiError(404, "Comment not found");

  await createAuditLog(
    req,
    "comment.approve",
    commentId,
    "Comment",
    `Admin approved comment: "${comment.content.substring(0, 50)}..."`,
    {}
  );

  return res.status(200).json(new ApiResponse(200, comment, "Comment approved successfully"));
});

// ─── DELETE /api/v1/admin/comments/bulk ───────────────────────────────────────
// @Desc: Bulk delete comments
// @Access: Admin only
const bulkDeleteComments = asyncHandler(async (req, res) => {
  const { commentIds } = req.body;

  if (!Array.isArray(commentIds) || commentIds.length === 0) {
    throw new ApiError(400, "commentIds array is required and cannot be empty");
  }

  if (commentIds.length > 100) {
    throw new ApiError(400, "Cannot bulk delete more than 100 comments at once");
  }

  const validIds = commentIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
  if (validIds.length === 0) throw new ApiError(400, "No valid comment IDs provided");

  // Get all reply IDs for proper cascade
  const replyIds = await Comment.find({ parentComment: { $in: validIds } }).distinct("_id");
  const allIds = [...validIds, ...replyIds.map((id) => id.toString())];

  await Promise.all([
    Comment.deleteMany({ _id: { $in: allIds } }),
    Like.deleteMany({ comment: { $in: allIds } }),
  ]);

  await createAuditLog(
    req,
    "comment.bulk_delete",
    null,
    "Comment",
    `Admin bulk deleted ${validIds.length} comments`,
    { count: validIds.length, commentIds: validIds }
  );

  return res.status(200).json(
    new ApiResponse(200, { deletedCount: validIds.length }, `${validIds.length} comments deleted successfully`)
  );
});

module.exports = {
  getAllComments,
  adminDeleteComment,
  hideComment,
  approveComment,
  bulkDeleteComments,
};
