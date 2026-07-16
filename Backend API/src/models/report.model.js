const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    // What is being reported
    type: {
      type: String,
      enum: ["video", "comment", "channel"],
      required: [true, "Report type is required"],
      index: true,
    },
    // Reference to the reported content
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Video",
    },
    comment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
    },
    channel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Who submitted the report
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Reporter is required"],
    },
    // Reason for report
    reason: {
      type: String,
      enum: [
        "spam",
        "harassment",
        "hate_speech",
        "violence",
        "misinformation",
        "copyright",
        "sexual_content",
        "other",
      ],
      required: [true, "Report reason is required"],
    },
    description: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    // Report status
    status: {
      type: String,
      enum: ["pending", "resolved", "dismissed"],
      default: "pending",
      index: true,
    },
    // Admin who handled the report
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    resolvedAt: {
      type: Date,
    },
    adminNotes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Indexes for efficient queries
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ type: 1, status: 1 });

const Report = mongoose.model("Report", reportSchema);

module.exports = Report;
