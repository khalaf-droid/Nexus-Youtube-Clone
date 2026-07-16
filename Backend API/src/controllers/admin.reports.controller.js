const mongoose = require("mongoose");
const Report = require("../models/report.model");
const User = require("../models/user.model");
const Video = require("../models/video.model");
const Comment = require("../models/comment.model");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { createAuditLog } = require("./admin.users.controller");

// ─── POST /api/v1/admin/reports ───────────────────────────────────────────────
// @Desc: Submit a content report (available to all authenticated users)
// @Access: Private (authenticated users)
const submitReport = asyncHandler(async (req, res) => {
  const { type, targetId, reason, description = "" } = req.body;

  if (!type || !targetId || !reason) {
    throw new ApiError(400, "Type, targetId, and reason are required");
  }

  if (!["video", "comment", "channel"].includes(type)) {
    throw new ApiError(400, "Invalid report type. Must be video, comment, or channel");
  }

  if (!mongoose.Types.ObjectId.isValid(targetId)) {
    throw new ApiError(400, "Invalid target ID");
  }

  // Verify the target exists
  let target;
  if (type === "video") {
    target = await Video.findById(targetId);
  } else if (type === "comment") {
    target = await Comment.findById(targetId);
  } else {
    target = await User.findById(targetId);
  }

  if (!target) {
    throw new ApiError(404, `${type} not found`);
  }

  // Prevent duplicate reports from same user
  const existing = await Report.findOne({
    type,
    [type]: targetId,
    reportedBy: req.user._id,
    status: "pending",
  });

  if (existing) {
    throw new ApiError(409, "You have already reported this content");
  }

  const reportData = {
    type,
    reportedBy: req.user._id,
    reason,
    description: description.substring(0, 1000),
  };

  reportData[type] = targetId;

  const report = await Report.create(reportData);

  return res.status(201).json(
    new ApiResponse(201, report, "Report submitted successfully")
  );
});

// ─── GET /api/v1/admin/reports ────────────────────────────────────────────────
// @Desc: Get all reports with filter, search, and pagination
// @Access: Admin only
const getAllReports = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    type,
    status,
    reason,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;

  const matchStage = {};

  if (type) matchStage.type = type;
  if (status) matchStage.status = status;
  if (reason) matchStage.reason = reason;

  const totalCount = await Report.countDocuments(matchStage);

  const pipeline = [
    { $match: matchStage },
    {
      $lookup: {
        from: "users",
        localField: "reportedBy",
        foreignField: "_id",
        as: "reportedBy",
        pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1 } }],
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "resolvedBy",
        foreignField: "_id",
        as: "resolvedBy",
        pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1 } }],
      },
    },
    // Conditionally look up the reported content
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "videoData",
        pipeline: [{ $project: { title: 1, thumbnail: 1, owner: 1 } }],
      },
    },
    {
      $lookup: {
        from: "comments",
        localField: "comment",
        foreignField: "_id",
        as: "commentData",
        pipeline: [{ $project: { content: 1, owner: 1, video: 1 } }],
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "channel",
        foreignField: "_id",
        as: "channelData",
        pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1 } }],
      },
    },
    {
      $addFields: {
        reportedBy: { $first: "$reportedBy" },
        resolvedBy: { $first: "$resolvedBy" },
        reportedContent: {
          $switch: {
            branches: [
              { case: { $eq: ["$type", "video"] }, then: { $first: "$videoData" } },
              { case: { $eq: ["$type", "comment"] }, then: { $first: "$commentData" } },
              { case: { $eq: ["$type", "channel"] }, then: { $first: "$channelData" } },
            ],
            default: null,
          },
        },
      },
    },
    { $unset: ["videoData", "commentData", "channelData"] },
    { $sort: { [sortBy]: sortType === "asc" ? 1 : -1 } },
    { $skip: (Number(page) - 1) * Number(limit) },
    { $limit: Number(limit) },
  ];

  const reports = await Report.aggregate(pipeline);

  // Count by status for summary
  const statusSummary = await Report.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const summary = { pending: 0, resolved: 0, dismissed: 0 };
  statusSummary.forEach((s) => {
    summary[s._id] = s.count;
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        reports,
        totalCount,
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit)),
        summary,
      },
      "Reports fetched successfully"
    )
  );
});

// ─── GET /api/v1/admin/reports/:reportId ──────────────────────────────────────
// @Desc: Get single report detail
// @Access: Admin only
const getReportById = asyncHandler(async (req, res) => {
  const { reportId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(reportId)) throw new ApiError(400, "Invalid report ID");

  const report = await Report.findById(reportId)
    .populate("reportedBy", "username fullName avatar email")
    .populate("resolvedBy", "username fullName avatar")
    .populate("video", "title thumbnail owner")
    .populate("comment", "content owner video")
    .populate("channel", "username fullName avatar");

  if (!report) throw new ApiError(404, "Report not found");

  return res.status(200).json(new ApiResponse(200, report, "Report fetched successfully"));
});

// ─── PATCH /api/v1/admin/reports/:reportId/resolve ────────────────────────────
// @Desc: Resolve a report
// @Access: Admin only
const resolveReport = asyncHandler(async (req, res) => {
  const { reportId } = req.params;
  const { adminNotes = "" } = req.body;

  if (!mongoose.Types.ObjectId.isValid(reportId)) throw new ApiError(400, "Invalid report ID");

  const report = await Report.findByIdAndUpdate(
    reportId,
    {
      $set: {
        status: "resolved",
        resolvedBy: req.user._id,
        resolvedAt: new Date(),
        adminNotes,
      },
    },
    { new: true }
  )
    .populate("reportedBy", "username fullName avatar")
    .populate("resolvedBy", "username fullName avatar");

  if (!report) throw new ApiError(404, "Report not found");

  await createAuditLog(
    req,
    "report.resolve",
    reportId,
    "Report",
    `Admin resolved report #${reportId}`,
    { type: report.type, reason: report.reason, adminNotes }
  );

  return res.status(200).json(new ApiResponse(200, report, "Report resolved successfully"));
});

// ─── PATCH /api/v1/admin/reports/:reportId/dismiss ────────────────────────────
// @Desc: Dismiss a report (mark as not actionable)
// @Access: Admin only
const dismissReport = asyncHandler(async (req, res) => {
  const { reportId } = req.params;
  const { adminNotes = "" } = req.body;

  if (!mongoose.Types.ObjectId.isValid(reportId)) throw new ApiError(400, "Invalid report ID");

  const report = await Report.findByIdAndUpdate(
    reportId,
    {
      $set: {
        status: "dismissed",
        resolvedBy: req.user._id,
        resolvedAt: new Date(),
        adminNotes,
      },
    },
    { new: true }
  )
    .populate("reportedBy", "username fullName avatar")
    .populate("resolvedBy", "username fullName avatar");

  if (!report) throw new ApiError(404, "Report not found");

  await createAuditLog(
    req,
    "report.dismiss",
    reportId,
    "Report",
    `Admin dismissed report #${reportId}`,
    { type: report.type, reason: report.reason, adminNotes }
  );

  return res.status(200).json(new ApiResponse(200, report, "Report dismissed successfully"));
});

module.exports = {
  submitReport,
  getAllReports,
  getReportById,
  resolveReport,
  dismissReport,
};
