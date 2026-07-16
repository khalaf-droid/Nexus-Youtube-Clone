const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    // Admin who performed the action
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Admin is required"],
      index: true,
    },
    // Action performed
    action: {
      type: String,
      required: [true, "Action is required"],
      enum: [
        // User actions
        "user.suspend",
        "user.ban",
        "user.unban",
        "user.delete",
        "user.promote",
        "user.demote",
        "user.verify",
        "user.reset_password",
        // Video actions
        "video.delete",
        "video.force_private",
        "video.force_public",
        "video.feature",
        "video.unfeature",
        // Comment actions
        "comment.delete",
        "comment.hide",
        "comment.approve",
        "comment.bulk_delete",
        // Report actions
        "report.resolve",
        "report.dismiss",
        // Settings actions
        "settings.update",
        // System actions
        "system.maintenance_toggle",
      ],
      index: true,
    },
    // Target of the action (flexible to hold any resource ID)
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    // What type of resource was targeted
    targetType: {
      type: String,
      enum: ["User", "Video", "Comment", "Report", "Settings", "System"],
    },
    // Human-readable description
    description: {
      type: String,
      required: true,
    },
    // Metadata snapshot (before/after state or relevant details)
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    // IP address of the admin
    ipAddress: {
      type: String,
      default: "",
    },
    // User agent of the admin
    userAgent: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Compound index for efficient queries
auditLogSchema.index({ admin: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

module.exports = AuditLog;
