const User = require("../models/user.model");
const Video = require("../models/video.model");
const Subscription = require("../models/subscription.model");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  deleteFromCloudinary,
  uploadToCloudinary,
} = require("../utils/cloudinary");

//@Desc: Get channel profile information
//@route: GET /api/v1/channels/:username
//@Access:Public
const getChannelInfo = asyncHandler(async (req, res) => {
  const { username } = req.params;
  if (!username) {
    throw new ApiError(400, "Username is required");
  }
  //Get the channel
  const channel = await User.findOne({ username: username.toLowerCase() }).select(
    "-password -refreshToken -watchHistory -notificationSettings -email"
  );
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }

  const subscribersCount = await Subscription.countDocuments({ channel: channel._id });
  
  let isSubscribed = false;
  if (req.user) {
    const sub = await Subscription.findOne({ subscriber: req.user._id, channel: channel._id });
    isSubscribed = !!sub;
  }

  const channelObj = channel.toObject();
  channelObj.subscribersCount = subscribersCount;
  channelObj.isSubscribed = isSubscribed;

  return res
    .status(200)
    .json(new ApiResponse(200, channelObj, "Channel fetched successfully"));
});

//@Desc: Update channel profile information and cover image
//@route: PATH /api/v1/channels
//@Access:Private
const updateChannelInfo = asyncHandler(async (req, res) => {
  const { channelDescription, channelTags, socialLinks } = req.body;
  //Prepare update object
  const updateData = {};
  if (channelDescription !== undefined) {
    updateData.channelDescription = channelDescription;
  }
  if (channelTags !== undefined) {
    updateData.channelTags = Array.isArray(channelTags)
      ? channelTags
      : JSON.parse(channelTags);
  }

  if (socialLinks !== undefined) {
    try {
      updateData.socialLinks =
        typeof socialLinks === "object" ? socialLinks : JSON.parse(socialLinks);
    } catch {
      throw new ApiError(400, "Invalid socialLinks format");
    }
  }

  // Update channel cover image if provided
  let coverImageUpdate = {};
  if (req?.files?.coverImage?.[0]?.path) {
    const coverImageLocalPath = req?.files?.coverImage?.[0]?.path;
    //Upload new cover image
    const uploadResult = await uploadToCloudinary(
      coverImageLocalPath,
      "youtube/cover-images"
    );
    if (!uploadResult) {
      throw new ApiError(500, "Error uploading cover image");
    }
    
    // Delete old cover image only after successful upload
    if (req?.user?.coverImage?.public_id) {
      await deleteFromCloudinary(req.user.coverImage.public_id, "image");
    }

    coverImageUpdate.coverImage = {
      public_id: uploadResult.public_id,
      url: uploadResult.secure_url,
    };
  }

  //Merge updates
  const updateObject = {
    ...updateData,
    ...coverImageUpdate,
  };

  //Update the user
  const updatedUser = await User.findByIdAndUpdate(req.user._id, updateObject, {
    new: true,
  }).select("-password -refreshToken");
  return res
    .status(200)
    .json(new ApiResponse(200, updatedUser, "Channel updated successfully"));
});

//@Desc: Update channel notification preferences
//@route: PATH /api/v1/channels/notifications
//@Access:Private
const updateNotificationSettings = asyncHandler(async (req, res) => {
  const { emailNotification, subscriptionActivity, commentActivity } = req.body;

  //Prepare update object
  const notificationSettings = {};
  if (emailNotification !== undefined) {
    notificationSettings["notificationSettings.emailNotification"] =
      emailNotification;
  }

  if (subscriptionActivity !== undefined) {
    notificationSettings["notificationSettings.subscriptionActivity"] =
      subscriptionActivity;
  }

  if (commentActivity !== undefined) {
    notificationSettings["notificationSettings.commentActivity"] =
      commentActivity;
  }

  if (Object.keys(notificationSettings).length === 0) {
    throw new ApiError(400, "No settings provided to update");
  }
  //Update the user
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: notificationSettings,
    },
    { new: true }
  ).select("notificationSettings");
  if (!updatedUser) {
    throw new ApiError(500, "Error updating notification settings");
  }
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        updatedUser.notificationSettings,
        "Notification settings updated successfully"
      )
    );
});

//!@Desc: channel videos with pagination and sorting
//@route: GET /api/v1/channels/:username/videos?page=1&limit=10&sortBy=createdAt&sortType=desc
//@Access:Public
const getChannelVideos = asyncHandler(async (req, res) => {
  const { username } = req.params;
  const {
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;
  if (!username) {
    throw new ApiError(400, "Username is required");
  }
  //Find channel by username
  const channel = await User.findOne({ username: username.toLowerCase() });
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }
  //Build video query
  const videoQuery = {
    owner: channel._id,
    isPublished: true,
  };
  // If current user is the channel owner, show unpublished videos too
  if (req.user && req.user._id.toString() === channel._id.toString()) {
    delete videoQuery.isPublished;
  }
  //Get videos with pagination
  const videos = await Video.find(videoQuery)
    .sort({
      [sortBy]: sortType === "asc" ? 1 : -1,
    })
    .skip(Number(page - 1) * Number(limit))
    .limit(Number(limit));
  // Get total count for pagination
  const totalVideos = await Video.countDocuments(videoQuery);
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        totalVideos,
        currentPage: Number(page),
        totalPages: Math.ceil(totalVideos / Number(limit)),
      },
      "Channel videos fetched successfully"
    )
  );
});

//@Desc: Generate shareable link for a channel
//@route: GET /api/v1/channels/:username/share
//@Access:Public
const getChannelShareLink = asyncHandler(async (req, res) => {
  const { username } = req.params;
  if (!username) {
    throw new ApiError(400, "Username is required");
  }

  //Find channel by username
  const channel = await User.findOne({ username: username.toLowerCase() });
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }
  // Generate share link (in a real app, this might integrate with a URL shortener service)
  const shareLink = `${req.protocol}://${req.get(
    "host"
  )}/api/v1/channels/${username}`;
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { shareLink },
        "Channel share generated successfully"
      )
    );
});

module.exports = {
  getChannelInfo,
  updateChannelInfo,
  updateNotificationSettings,
  getChannelVideos,
  getChannelShareLink,
};
