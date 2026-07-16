const User = require("../models/user.model");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

/**
 * Middleware to verify that the authenticated user is an admin.
 * Must be used AFTER verifyJWT (req.user must be set).
 *
 * Performs a DB lookup on every request to ensure the isAdmin flag
 * is current (avoids stale JWT claims).
 */
const verifyAdmin = asyncHandler(async (req, res, next) => {
  // req.user is set by verifyJWT
  if (!req.user) {
    throw new ApiError(401, "Unauthorized: authentication required");
  }

  // Re-fetch from DB to ensure isAdmin is current (not stale from JWT)
  const user = await User.findById(req.user._id).select(
    "isAdmin isSuspended isBanned"
  );

  if (!user) {
    throw new ApiError(401, "Unauthorized: user not found");
  }

  if (!user.isAdmin) {
    throw new ApiError(403, "Forbidden: admin access required");
  }

  // Attach fresh admin user to request
  req.admin = user;
  next();
});

module.exports = verifyAdmin;
