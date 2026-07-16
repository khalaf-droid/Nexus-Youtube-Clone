const express = require("express");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const {
  registerUser,
  loginUser,
  googleLogin,
  logoutUser,
  refreshAccessToken,
  changePassword,
  getCurrentUser,
  updateAccountDetails,
  updateAvatar,
  getUserChannelProfile,
  getWatchHistory,
  removeFromWatchHistory,
  clearWatchHistory,
  requestPasswordReset,
  resetPassword,
  updateCoverImage,
  deleteAvatar,
  deleteCoverImage,
  verifyEmailOTP,
  resendEmailOTP,
} = require("../controllers/user.controller");
const { upload } = require("../middlewares/multer.middleware");
const verifyJWT = require("../middlewares/auth.middleware");

const userRouter = express.Router();

//Public routes
userRouter.post(
  "/register",
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  registerUser
);

const otpResendLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 1, // 1 request per minute
  message: { success: false, message: "Please wait 60 seconds before requesting a new OTP" },
  standardHeaders: true,
  legacyHeaders: false,
});

userRouter.post("/verify-email", verifyEmailOTP);
userRouter.post("/resend-verification-email", otpResendLimiter, resendEmailOTP);

userRouter.post("/login", loginUser);
userRouter.post("/google-login", googleLogin);

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs for refresh token
  message: { success: false, message: "Too many refresh requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

userRouter.post("/refresh-token", refreshLimiter, refreshAccessToken);

//Password reset routes
userRouter.post("/request-reset-password", requestPasswordReset);
userRouter.post("/reset-password/:token", resetPassword);
//Private routes

//!Protected routes ()
userRouter.use(verifyJWT);
userRouter.post("/logout", logoutUser);
userRouter.get("/current-user", getCurrentUser);
userRouter.patch("/change-password", changePassword);
userRouter.patch("/update-account", updateAccountDetails);

//Avatar and cover image routes
userRouter.patch("/avatar", upload.single("avatar"), updateAvatar);
userRouter.delete("/avatar", deleteAvatar);
userRouter.patch("/cover-image", upload.single("coverImage"), updateCoverImage);
userRouter.delete("/cover-image", deleteCoverImage);

//Channel routes
userRouter.get("/c/:username", getUserChannelProfile);
userRouter.get("/history", getWatchHistory);
userRouter.delete("/history/:videoId", removeFromWatchHistory);
userRouter.delete("/history", clearWatchHistory);

module.exports = userRouter;
