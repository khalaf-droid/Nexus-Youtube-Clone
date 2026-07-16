const mongoose = require("mongoose");
const AuditLog = require("../models/auditLog.model");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// ─── GET /api/v1/admin/audit-logs ─────────────────────────────────────────────
// @Desc: Get paginated audit logs with filter
// @Access: Admin only
const getAuditLogs = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 50,
    adminId,
    action,
    targetType,
    sortType = "desc",
  } = req.query;

  const matchStage = {};

  if (adminId && mongoose.Types.ObjectId.isValid(adminId)) {
    matchStage.admin = new mongoose.Types.ObjectId(adminId);
  }
  if (action) matchStage.action = action;
  if (targetType) matchStage.targetType = targetType;

  const totalCount = await AuditLog.countDocuments(matchStage);

  const logs = await AuditLog.find(matchStage)
    .populate("admin", "username fullName avatar")
    .sort({ createdAt: sortType === "asc" ? 1 : -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .lean();

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        logs,
        totalCount,
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit)),
      },
      "Audit logs fetched successfully"
    )
  );
});

module.exports = { getAuditLogs };
