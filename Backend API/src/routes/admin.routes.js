const express = require("express");
const verifyJWT = require("../middlewares/auth.middleware");
const verifyAdmin = require("../middlewares/admin.middleware");

// Controllers
const {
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
} = require("../controllers/admin.users.controller");

const {
  getAllVideos,
  adminDeleteVideo,
  forcePrivateVideo,
  forcePublicVideo,
  toggleFeatureVideo,
  getVideoStats,
} = require("../controllers/admin.videos.controller");

const {
  getAllComments,
  adminDeleteComment,
  hideComment,
  approveComment,
  bulkDeleteComments,
} = require("../controllers/admin.comments.controller");

const {
  submitReport, // This one is not admin-only, it's for users to submit
  getAllReports,
  getReportById,
  resolveReport,
  dismissReport,
} = require("../controllers/admin.reports.controller");

const {
  getPlatformOverview,
  getGrowthData,
  getTopCreators,
  getMostViewedVideos,
  getCategoryStats,
} = require("../controllers/admin.analytics.controller");

const {
  getSettings,
  updateSettings,
} = require("../controllers/admin.settings.controller");

const {
  getAuditLogs,
} = require("../controllers/admin.auditlog.controller");

const {
  getSystemHealth,
} = require("../controllers/admin.system.controller");

const router = express.Router();

// ─── USER SUBMITTED REPORTS (Any Authenticated User) ───────────────────────────
router.post("/reports/submit", verifyJWT, submitReport);

// ─── ADMIN PROTECTED ROUTES ────────────────────────────────────────────────────
// Apply verifyJWT and verifyAdmin middlewares to all routes below this point
router.use(verifyJWT, verifyAdmin);

// Users Management
router.route("/users").get(getAllUsers);
router.route("/users/:userId").get(getUserById).delete(deleteUser);
router.route("/users/:userId/suspend").patch(suspendUser);
router.route("/users/:userId/unsuspend").patch(unsuspendUser);
router.route("/users/:userId/ban").patch(banUser);
router.route("/users/:userId/unban").patch(unbanUser);
router.route("/users/:userId/promote").patch(promoteUser);
router.route("/users/:userId/demote").patch(demoteUser);
router.route("/users/:userId/verify").patch(verifyUser);
router.route("/users/:userId/reset-password").post(adminResetPassword);

// Videos Management
router.route("/videos").get(getAllVideos);
router.route("/videos/:videoId").delete(adminDeleteVideo);
router.route("/videos/:videoId/force-private").patch(forcePrivateVideo);
router.route("/videos/:videoId/force-public").patch(forcePublicVideo);
router.route("/videos/:videoId/feature").patch(toggleFeatureVideo);
router.route("/videos/:videoId/stats").get(getVideoStats);

// Comments Management
router.route("/comments").get(getAllComments);
router.route("/comments/bulk-delete").delete(bulkDeleteComments); // Must be before /:commentId
router.route("/comments/:commentId").delete(adminDeleteComment);
router.route("/comments/:commentId/hide").patch(hideComment);
router.route("/comments/:commentId/approve").patch(approveComment);

// Reports Management
router.route("/reports").get(getAllReports);
router.route("/reports/:reportId").get(getReportById);
router.route("/reports/:reportId/resolve").patch(resolveReport);
router.route("/reports/:reportId/dismiss").patch(dismissReport);

// Analytics
router.route("/analytics/overview").get(getPlatformOverview);
router.route("/analytics/growth").get(getGrowthData);
router.route("/analytics/top-creators").get(getTopCreators);
router.route("/analytics/most-viewed").get(getMostViewedVideos);
router.route("/analytics/categories").get(getCategoryStats);

// Platform Settings
router.route("/settings").get(getSettings).patch(updateSettings);

// Audit Logs
router.route("/audit-logs").get(getAuditLogs);

// System
router.route("/system/health").get(getSystemHealth);

module.exports = router;
