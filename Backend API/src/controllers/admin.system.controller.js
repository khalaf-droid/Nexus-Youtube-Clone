const mongoose = require("mongoose");
const os = require("os");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// ─── GET /api/v1/admin/system/health ──────────────────────────────────────────
// @Desc: Get system health, DB stats, and server memory usage
// @Access: Admin only
const getSystemHealth = asyncHandler(async (req, res) => {
  // DB Stats
  let dbStats = {};
  try {
    if (mongoose.connection.db) {
      dbStats = await mongoose.connection.db.stats();
    }
  } catch (err) {
    console.error("Failed to get DB stats", err);
  }

  const health = {
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date(),
    server: {
      platform: os.platform(),
      release: os.release(),
      type: os.type(),
      arch: os.arch(),
      cpus: os.cpus().length,
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        usagePercent: ((os.totalmem() - os.freemem()) / os.totalmem()) * 100,
      },
      loadAvg: os.loadavg(),
    },
    process: {
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage(),
      pid: process.pid,
      nodeVersion: process.version,
    },
    database: {
      status: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
      host: mongoose.connection.host,
      name: mongoose.connection.name,
      stats: {
        collections: dbStats.collections || 0,
        objects: dbStats.objects || 0,
        avgObjSize: dbStats.avgObjSize || 0,
        dataSize: dbStats.dataSize || 0,
        storageSize: dbStats.storageSize || 0,
        indexes: dbStats.indexes || 0,
        indexSize: dbStats.indexSize || 0,
      },
    },
  };

  return res.status(200).json(
    new ApiResponse(200, health, "System health fetched successfully")
  );
});

module.exports = { getSystemHealth };
