const appConfig = require("../config/appConfig");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const ApiError = require("../utils/apiError");
const asyncHandler = require("../utils/asyncHandler");

//Middleware to authenticate user using JWT
const verifyJWT = asyncHandler(async (req, res, next) => {
  try {
    // Get token from cookies or Authorization header
    let token;
    token =
      req?.cookies?.accessToken || req?.headers?.authorization?.split(" ")?.[1];

    if (!token) {
      throw new ApiError(401, "Unauthorized request");
    }
    //Verify the token
    const decodedToken = jwt.verify(token, appConfig.accessTokenSecret);
    // Get the user from database
    const user = await User.findById(decodedToken._id).select(
      "-password -refreshToken"
    );
    if (!user) {
      throw new ApiError(401, "Invalid Access Token");
    }
    if (user.isBanned) {
      throw new ApiError(403, "Your account has been banned. Please contact support.");
    }
    //Add the user to request object
    req.user = user;
    next();
  } catch (error) {
    // Special handling for logout requests
    if (req.path === "/logout") {
      // Clear cookies even if token is invalid
      const cookieOptions = {
        httpOnly: true,
        sameSite: "lax",
        secure: appConfig.nodeEnv === "production",
        path: "/",
      };
      res.clearCookie("accessToken", cookieOptions);
      res.clearCookie("refreshToken", cookieOptions);
      return res.status(200).json({
        success: true,
        message: "Logout successfully",
        date: {},
      });
    }

    throw new ApiError(401, error?.message || "Invalid Access Token");
  }
});

const verifyJWTOptional = asyncHandler(async (req, res, next) => {
  try {
    let token = req?.cookies?.accessToken || req?.headers?.authorization?.split(" ")?.[1];
    if (token) {
      const decodedToken = jwt.verify(token, appConfig.accessTokenSecret);
      const user = await User.findById(decodedToken._id).select("-password -refreshToken");
      if (user) {
        if (user.isBanned) {
          throw new ApiError(403, "Your account has been banned. Please contact support.");
        }
        req.user = user;
      }
    }
  } catch (error) {
    // Ignore invalid tokens for optional routes
  }
  next();
});

verifyJWT.optional = verifyJWTOptional;
module.exports = verifyJWT;
