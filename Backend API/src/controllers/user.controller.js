const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const appConfig = require("../config/appConfig");
const User = require("../models/user.model");
const Subscription = require("../models/subscription.model");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require("../utils/cloudinary");
const sendEmail = require("../utils/sendEmail");
const { generateOTP, hashOTP } = require("../utils/otp");

const accessTokenCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: appConfig.nodeEnv === "production",
  path: "/",
  maxAge: 1 * 24 * 60 * 60 * 1000, // 1 day
};

const refreshTokenCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: appConfig.nodeEnv === "production",
  path: "/",
  maxAge: 10 * 24 * 60 * 60 * 1000, // 10 days
};

// Internal utility function to generate JWT tokens
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, "Error generating tokens");
  }
};
//@Desc:  Register a new user with optional avatar and cover image
//@route: POST /api/v1/users/register
//Access:Public
const registerUser = asyncHandler(async (req, res) => {
  //Get user details from request
  const { username, email, fullName, password } = req.body;
  //validations
  if (!username || !email || !fullName || !password) {
    throw new ApiError(400, "All fields are required");
  }
  //Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ username }, { email }],
  });
  if (existingUser) {
    throw new ApiError(409, "User with email or username already exists");
  }
  //Upload avatar if provided
  let avatarLocalPath;
  let avatarUpload = {};
  if (req.files && req.files.avatar && req?.files?.avatar[0]?.path) {
    avatarLocalPath = req.files.avatar[0].path;
    const uploadResult = await uploadToCloudinary(
      avatarLocalPath,
      "youtube/avatars"
    );

    if (!uploadResult) {
      throw new ApiError(500, "Error uploading avatar");
    }
    avatarUpload = {
      public_id: uploadResult.public_id,
      url: uploadResult.secure_url,
    };
  }

  //Upload cover image if provided
  let coverImageLocalPath;
  let coverImageUpload = {};
  if (req.files && req.files.coverImage && req?.files?.coverImage[0]?.path) {
    coverImageLocalPath = req.files.coverImage[0].path;
    const uploadResult = await uploadToCloudinary(
      coverImageLocalPath,
      "youtube/cover-images"
    );

    if (!uploadResult) {
      if (avatarUpload.public_id) await deleteFromCloudinary(avatarUpload.public_id);
      throw new ApiError(500, "Error uploading cover image");
    }
    coverImageUpload = {
      public_id: uploadResult.public_id,
      url: uploadResult.secure_url,
    };
  }

  let user;
  try {
    const { otp, hashedOTP } = generateOTP();

    user = await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      fullName,
      password,
      avatar: Object.keys(avatarUpload).length > 0 ? avatarUpload : undefined,
      coverImage:
        Object.keys(coverImageUpload).length > 0 ? coverImageUpload : undefined,
      isEmailVerified: false,
      emailVerificationOTP: hashedOTP,
      emailVerificationOTPExpiry: Date.now() + 10 * 60 * 1000, // 10 mins
    });

    // Send OTP email
    const message = `Your verification code is: ${otp}. It will expire in 10 minutes.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #ff0000; margin: 0;">Nexus</h1>
        </div>
        <h2 style="color: #333;">Welcome to Nexus, ${fullName}!</h2>
        <p style="color: #555; font-size: 16px;">Thank you for registering. Please verify your email address using the following One-Time Password (OTP):</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="background-color: #f4f4f4; padding: 15px 30px; font-size: 24px; font-weight: bold; letter-spacing: 5px; border-radius: 5px; color: #333;">${otp}</span>
        </div>
        <p style="color: #555; font-size: 14px;">This code will expire in <strong>10 minutes</strong>.</p>
        <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #e0e0e0; padding-top: 15px;">
          If you did not request this verification, please ignore this email. Your account will remain inactive.
        </p>
      </div>
    `;
    
    try {
      await sendEmail({
        email: user.email,
        subject: "Nexus - Verify Your Email",
        message,
        html,
      });
    } catch (emailError) {
      // If email fails, we shouldn't necessarily delete the user, but we can reset the OTP so they can request it again later
      console.error("Failed to send OTP email during registration:", emailError);
    }
  } catch (error) {
    if (avatarUpload.public_id) await deleteFromCloudinary(avatarUpload.public_id);
    if (coverImageUpload.public_id) await deleteFromCloudinary(coverImageUpload.public_id);
    throw new ApiError(500, "Error creating user: " + error.message);
  }

  // Remove sensitive fields
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationOTP -emailVerificationOTPExpiry"
  );

  if (!createdUser) {
    throw new Error("Error registering user");
  }
  //Return the response
  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User registered successfully. Please verify your email."));
});

// Shared account state validation logic
const validateAccountState = (user) => {
  if (user.isBanned) {
    throw new ApiError(403, "Your account has been banned. Please contact support.");
  }
  if (user.isSuspended) {
    throw new ApiError(403, "Your account has been suspended.");
  }
};

//@Desc:  Login user and generate tokens
//@route: POST /api/v1/users/login
//Access:Public
const loginUser = asyncHandler(async (req, res) => {
  // Get credentials from request
  const { email, username, password } = req.body;

  // Validate required fields
  if (!email && !username) {
    throw new ApiError(400, "Email or username is required");
  }

  if (!password) {
    throw new ApiError(400, "Password is required");
  }

  // Find user
  const query = [];
  if (email) query.push({ email: email.toLowerCase() });
  if (username) query.push({ username: username.toLowerCase() });

  const user = await User.findOne({
    $or: query,
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Validate shared account state
  validateAccountState(user);

  if (!user.isEmailVerified) {
    throw new ApiError(403, "Please verify your email before logging in", [{ field: "email", message: "unverified" }]);
  }

  // Check if password is correct
  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  // Generate tokens
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id
  );

  // Get user without sensitive fields
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  // Set cookies
  return res
    .status(200)
    .cookie("accessToken", accessToken, accessTokenCookieOptions)
    .cookie("refreshToken", refreshToken, refreshTokenCookieOptions)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully"
      )
    );
});

//@Desc:  Login/Register user with Google authentication
//@route: POST /api/v1/users/google-login
//Access:Public
const googleLogin = asyncHandler(async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    throw new ApiError(400, "Google ID Token is required");
  }

  const client = new OAuth2Client(appConfig.googleClientId);

  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: appConfig.googleClientId,
    });
    payload = ticket.getPayload();
  } catch (error) {
    throw new ApiError(401, "Invalid Google ID Token: " + error.message);
  }

  const { email, name, picture, email_verified } = payload;
  if (!email_verified) {
    throw new ApiError(401, "Google email not verified");
  }

  // Find user by email
  let user = await User.findOne({ email });

  if (user) {
    // Validate shared account state
    validateAccountState(user);

    // If Google verifies the email but the DB shows unverified, automatically upgrade the account
    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      user.emailVerificationOTP = undefined;
      user.emailVerificationOTPExpiry = undefined;
      user.otpAttempts = 0;
      user.otpLockUntil = undefined;
      await user.save({ validateBeforeSave: false });
    }
  } else {
    // Generate a unique username from the email prefix
    let baseUsername = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
    if (baseUsername.length < 3) {
      baseUsername = "user" + baseUsername;
    }
    
    let username = baseUsername;
    let usernameExists = await User.findOne({ username });
    
    while (usernameExists) {
      username = `${baseUsername}${Math.floor(Math.random() * 10000)}`;
      usernameExists = await User.findOne({ username });
    }

    // Generate random secure password for database requirement
    const crypto = require("crypto");
    const randomPassword = crypto.randomBytes(16).toString("hex") + "A1!";

    user = await User.create({
      username,
      email,
      fullName: name || "Google User",
      password: randomPassword,
      avatar: {
        url: picture || "",
        public_id: "",
      },
      isVerified: true,
      isEmailVerified: true,
    });
  }

  // Generate tokens
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

  const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(200)
    .cookie("accessToken", accessToken, accessTokenCookieOptions)
    .cookie("refreshToken", refreshToken, refreshTokenCookieOptions)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully with Google"
      )
    );
});

//@Desc:  Logout user and clear tokens
//@route: POST /api/v1/users/logout
//Access:Public
const logoutUser = asyncHandler(async (req, res) => {
  //Clear refresh token in database
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: { refreshToken: null },
    },
    { new: true }
  );
  //Clear cookie with all required options
  const clearCookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: appConfig.nodeEnv === "production",
    path: "/",
  };

  return res
    .status(200)
    .clearCookie("accessToken", clearCookieOptions)
    .clearCookie("refreshToken", clearCookieOptions)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

//@Desc:   Refresh access token using refresh token
//@route: POST /api/v1/users/refresh-token
//Access:Public
const refreshAccessToken = asyncHandler(async (req, res) => {
  try {
    // Get refresh token from cookies or body
    const incomingRefreshToken =
      req?.cookies?.refreshToken || req.body.refreshToken;

    if (!incomingRefreshToken) {
      throw new ApiError(401, "Refresh token is required");
    }
    //Verify the refresh token
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      appConfig.refreshTokenSecret
    );
    //Find the user with ths refresh token
    const user = await User.findById(decodedToken._id);
    if (!user) {
      throw new ApiError(401, "Invalid refresh token");
    }
    if (incomingRefreshToken !== user.refreshToken) {
      throw new ApiError(401, "Refresh token is expired or used");
    }
    //Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(user?._id);

    return res
      .status(200)
      .cookie("accessToken", accessToken, accessTokenCookieOptions)
      .cookie("refreshToken", newRefreshToken, refreshTokenCookieOptions)
      .json(
        new ApiResponse(
          200,
          {
            accessToken,
            refreshToken: newRefreshToken,
          },
          "Access token refreshed successfully"
        )
      );
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid Refresh token");
  }
});

//@Desc:    Change user password
//@route: POST /api/v1/users/change-password
//Access:Private
const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    throw new ApiError(400, "Old password and new password are required");
  }
  if (newPassword.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }
  //Find the user with password
  const user = await User.findById(req.user._id);
  //Check if old password is correct
  const isPasswordValid = await user.isPasswordCorrect(oldPassword);
  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid Old password ");
  }
  //Update password
  user.password = newPassword;

  await user.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
});

//@Desc:   Get current user's profile
//@route: GET /api/v1/users/current
//Access:Private
const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});

//@Desc:    Update user's account details
//@route: POST /api/v1/users/current
//Access:Private
const updateAccountDetails = asyncHandler(async (req, res) => {
  const { fullName, email } = req.body;
  if (!fullName && !email) {
    throw new ApiError(400, "At least one field is required");
  }

  const updateData = {};
  if (fullName) {
    updateData.fullName = fullName;
  }
  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ApiError(400, "Invalid email format");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser && existingUser._id.toString() !== req.user._id.toString()) {
      throw new ApiError(409, "Email is already taken");
    }
    updateData.email = email.toLowerCase();
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: updateData,
    },
    { new: true }
  ).select("-password -refreshToken");
  return res
    .status(200)
    .json(new ApiResponse(200, user, "Account details updated successfully"));
});

//@Desc: Update user's avatar
//@route: PATCH /api/v1/users/avatar
//Access:Private
const updateAvatar = asyncHandler(async (req, res) => {
  //Get avatar file
  const avatarLocalPath = req.file.path;
  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }
  //get current user
  const user = await User.findById(req.user._id);
  //Upload new Avatar
  const uploadResult = await uploadToCloudinary(
    avatarLocalPath,
    "youtube/avatars"
  );
  if (!uploadResult) {
    throw new ApiError(500, "Error uploading avatar");
  }
  
  //Delete old avatar only after new one is successfully uploaded
  if (user?.avatar?.public_id) {
    await deleteFromCloudinary(user.avatar.public_id);
  }
  //Update the user
  const updatedUser = await User.findByIdAndUpdate(
    req?.user?._id,
    {
      $set: {
        avatar: {
          public_id: uploadResult.public_id,
          url: uploadResult.secure_url,
        },
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, updatedUser, "Avatar updated"));
});

//@Desc: Delete user's avatar
//@route: DELETE /api/v1/users/avatar
//@access: Private
const deleteAvatar = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user?.avatar?.public_id) {
    await deleteFromCloudinary(user.avatar.public_id);
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $unset: { avatar: "" } },
    { new: true }
  ).select("-password -__v");

  return res.status(200).json(new ApiResponse(200, updatedUser, "Avatar deleted successfully"));
});

//!@Desc: Update user's cover image
//@route: PATCH /api/v1/users/cover-image
//Access:Private

const updateCoverImage = asyncHandler(async (req, res) => {
  //Get cover image file
  const coverImageLocalPath = req.file.path;
  if (!coverImageLocalPath) {
    throw new ApiError(400, "Cover image file is required");
  }
  //get current user
  const user = await User.findById(req.user._id);
  //Upload new Cover Image
  const uploadResult = await uploadToCloudinary(
    coverImageLocalPath,
    "youtube/coverImages"
  );
  if (!uploadResult) {
    throw new ApiError(500, "Error uploading Cover Image");
  }

  //Delete old cover image only after new one is successfully uploaded
  if (user?.coverImage?.public_id) {
    await deleteFromCloudinary(user.coverImage.public_id);
  }
  //Update the user
  const updatedUser = await User.findByIdAndUpdate(
    req?.user?._id,
    {
      $set: {
        coverImage: {
          public_id: uploadResult.public_id,
          url: uploadResult.secure_url,
        },
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, updatedUser, "Cover image updated"));
});

//@Desc: Delete user's cover image
//@route: DELETE /api/v1/users/cover-image
//@access: Private
const deleteCoverImage = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user?.coverImage?.public_id) {
    await deleteFromCloudinary(user.coverImage.public_id);
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $unset: { coverImage: "" } },
    { new: true }
  ).select("-password -__v");

  return res.status(200).json(new ApiResponse(200, updatedUser, "Cover image deleted successfully"));
});

//!@Desc: Get user's channel profile with subscription details
//@route: GET /api/v1/users/c/:username
//Access:Public
const getUserChannelProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  if (!username) {
    throw new ApiError(400, "Username is required");
  }

  const channel = await User.findOne({ username: username.toLowerCase() }).select(
    "-password -refreshToken -watchHistory -notificationSettings -email -isVerified"
  );

  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }

  if (channel.isBanned) {
    throw new ApiError(403, "This channel has been banned");
  }

  const [subscriberCount, subscription] = await Promise.all([
    Subscription.countDocuments({ channel: channel._id }),
    req.user
      ? Subscription.findOne({
          subscriber: req.user._id,
          channel: channel._id,
        })
      : null,
  ]);

  const isSubscribed = !!subscription;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...channel.toObject(),
        subscriberCount,
        isSubscribed,
      },
      "Channel profile fetched successfully"
    )
  );
});

//!@Desc:  Get user's watch history
//@route: GET /api/v1/users/watch-history
//Access:Private
const getWatchHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const totalCount = user.watchHistory.length;

  const paginatedVideos = await User.findById(req.user._id).populate({
    path: "watchHistory",
    options: {
      sort: { createdAt: -1 },
      skip: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
    },
    populate: {
      path: "owner",
      select: "username fullName avatar",
    },
  });

  const totalPages = Math.ceil(totalCount / Number(limit));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos: paginatedVideos.watchHistory,
        totalCount,
        currentPage: Number(page),
        totalPages,
      },
      "Watch history fetched successfully"
    )
  );
});

//@Desc:  Remove a video from watch history
//@route: DELETE /api/v1/users/history/:videoId
//Access:Private
const removeFromWatchHistory = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!videoId) {
    throw new ApiError(400, "Video ID is required");
  }

  await User.findByIdAndUpdate(
    req.user._id,
    {
      $pull: { watchHistory: videoId },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Video removed from watch history successfully"));
});

//@Desc:  Clear all watch history
//@route: DELETE /api/v1/users/history
//Access:Private
const clearWatchHistory = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: { watchHistory: [] },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Watch history cleared successfully"));
});

//!@Desc: Request password reset email
//@route: POST /api/v1/users/request-reset-password
//Access:Public
const requestPasswordReset = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  // Find user by email
  const user = await User.findOne({ email: email.toLowerCase() });

  // Always return success to prevent user enumeration
  if (!user) {
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "If an account with that email exists, a password reset link has been sent"
        )
      );
  }

  // Generate a password reset token (short expiry: 15 minutes)
  const resetToken = jwt.sign(
    { _id: user._id },
    appConfig.accessTokenSecret,
    { expiresIn: "15m" }
  );

  // Store token and expiry on user document
  user.refreshPasswordToken = resetToken;
  user.resetPasswordExpiry = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await user.save({ validateBeforeSave: false });

  // TODO: Send email with reset link (requires email service integration)
  // const resetUrl = `${req.protocol}://${req.get("host")}/api/v1/users/reset-password/${resetToken}`;
  // await sendEmail(user.email, "Password Reset Request", resetUrl);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "If an account with that email exists, a password reset link has been sent"
      )
    );
});

//!@Desc:  Reset password using reset token
//@route: POST /api/v1/users/reset-password/:token
//Access:Public
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  if (!token) {
    throw new ApiError(400, "Reset token is required");
  }

  if (!newPassword) {
    throw new ApiError(400, "New password is required");
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  // Verify the JWT token
  let decodedToken;
  try {
    decodedToken = jwt.verify(token, appConfig.accessTokenSecret);
  } catch (error) {
    throw new ApiError(401, "Invalid or expired reset token");
  }

  // Find user with this token and check expiry
  const user = await User.findOne({
    _id: decodedToken._id,
    refreshPasswordToken: token,
  });

  if (!user) {
    throw new ApiError(401, "Invalid reset token");
  }

  if (!user.resetPasswordExpiry || new Date(user.resetPasswordExpiry) < new Date()) {
    throw new ApiError(401, "Reset token has expired");
  }

  // Update password and clear reset token fields
  user.password = newPassword;
  user.refreshPasswordToken = undefined;
  user.resetPasswordExpiry = undefined;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully"));
});

//@Desc: Verify Email OTP
//@route: POST /api/v1/users/verify-email
//Access:Public
const verifyEmailOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    throw new ApiError(400, "Email and OTP are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, "Email is already verified");
  }

  // Check if account is temporarily locked
  if (user.otpLockUntil && user.otpLockUntil > new Date()) {
    const minutesLeft = Math.ceil((user.otpLockUntil - new Date()) / 60000);
    throw new ApiError(403, `Too many failed attempts. Please try again after ${minutesLeft} minute(s).`);
  }

  if (!user.emailVerificationOTP || !user.emailVerificationOTPExpiry) {
    throw new ApiError(400, "No OTP found. Please request a new one.");
  }

  if (Date.now() > new Date(user.emailVerificationOTPExpiry).getTime()) {
    throw new ApiError(400, "OTP has expired. Please request a new one.");
  }

  const providedHash = hashOTP(otp.toString());
  if (providedHash !== user.emailVerificationOTP) {
    user.otpAttempts += 1;
    if (user.otpAttempts >= 5) {
      user.otpLockUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
    }
    await user.save({ validateBeforeSave: false });
    
    if (user.otpAttempts >= 5) {
      throw new ApiError(403, "Too many failed attempts. Account locked for 15 minutes.");
    }
    throw new ApiError(400, `Invalid OTP. ${5 - user.otpAttempts} attempt(s) remaining.`);
  }

  // Mark as verified and clean up
  user.isEmailVerified = true;
  user.emailVerificationOTP = undefined;
  user.emailVerificationOTPExpiry = undefined;
  user.otpAttempts = 0;
  user.otpLockUntil = undefined;
  await user.save({ validateBeforeSave: false });

  // Return success WITHOUT generating JWT tokens
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Email verified successfully. You can now log in."
      )
    );
});

//@Desc: Resend Email OTP
//@route: POST /api/v1/users/resend-verification-email
//Access:Public
const resendEmailOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, "Email is already verified");
  }

  const { otp, hashedOTP } = generateOTP();

  user.emailVerificationOTP = hashedOTP;
  user.emailVerificationOTPExpiry = Date.now() + 10 * 60 * 1000; // 10 mins
  // Reset lock and attempts upon requesting a new OTP
  user.otpAttempts = 0;
  user.otpLockUntil = undefined;
  await user.save({ validateBeforeSave: false });

  // Send email
  const message = `Your new verification code is: ${otp}. It will expire in 10 minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #ff0000; margin: 0;">Nexus</h1>
      </div>
      <h2 style="color: #333;">Verify Your Email</h2>
      <p style="color: #555; font-size: 16px;">Hello ${user.fullName},</p>
      <p style="color: #555; font-size: 16px;">You requested a new verification code. Please use the following One-Time Password (OTP):</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="background-color: #f4f4f4; padding: 15px 30px; font-size: 24px; font-weight: bold; letter-spacing: 5px; border-radius: 5px; color: #333;">${otp}</span>
      </div>
      <p style="color: #555; font-size: 14px;">This code will expire in <strong>10 minutes</strong>.</p>
      <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #e0e0e0; padding-top: 15px;">
        If you did not request this, please ignore this email.
      </p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: "Nexus - Resend Verification Code",
    message,
    html,
  });

  return res.status(200).json(new ApiResponse(200, {}, "Verification email sent successfully"));
});

module.exports = {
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
};
