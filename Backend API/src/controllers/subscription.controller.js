const mongoose = require("mongoose");
const Subscription = require("../models/subscription.model");
const User = require("../models/user.model");
const ApiError = require("../utils/apiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { createNotification } = require("./notification.controller");
const Video = require("../models/video.model");

//@Desc: Toggle subscription status for a channel (subscribe/unsubscribe)
//@route: POST /api/v1/channels/:channelId/subscribe
//@Access:Private
const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  if (!channelId) {
    throw new ApiError(400, "Channel ID is required");
  }

  let channelObjectId;
  try {
    channelObjectId = new mongoose.Types.ObjectId(channelId);
  } catch {
    throw new ApiError(400, "Invalid Channel ID");
  }

  const channel = await User.findById(channelObjectId);
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }
  if (channelId.toString() === req.user._id.toString()) {
    throw new ApiError(400, "You cannot subscribe to your own channel");
  }

  const subscription = await Subscription.findOne({
    subscriber: req.user._id,
    channel: channelObjectId,
  });
  let message;
  let isSubscribed;
  if (subscription) {
    await Subscription.findByIdAndDelete(subscription._id);
    message = "Unsubscribed successfully";
    isSubscribed = false;
  } else {
    await Subscription.create({
      subscriber: req.user._id,
      channel: channelObjectId,
    });
    message = "Subscribed successfully";
    isSubscribed = true;
    await createNotification(
      channelId,
      req.user._id,
      "SUBSCRIPTION",
      `${req.user.fullName} subscribed to your channel`
    );
  }
  return res.status(200).json(new ApiResponse(200, { subscribed: isSubscribed }, message));
});

//@Desc: Get all channels that a user has subscribed to

//@Desc: Get all channels that a user has subscribed to
//@route: GET /api/v1/users/:subscriberId/subscribed-channels
//@Access:Private
const getUserSubscribedChannels = asyncHandler(async (req, res) => {
  const { subscriberId } = req.params;
  const subscriberIdToUse = subscriberId || req.user._id;
  if (!subscriberIdToUse) {
    throw new ApiError(400, "Subscriber ID is required");
  }
  let subscriberObjectId;
  try {
    subscriberObjectId = new mongoose.Types.ObjectId(subscriberIdToUse);
  } catch {
    throw new ApiError(400, "Invalid Subscriber ID");
  }
  const subscriptions = await Subscription.aggregate([
    {
      $match: {
        subscriber: subscriberObjectId,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "channel",
        foreignField: "_id",
        as: "channelInfo",
        pipeline: [
          {
            $project: {
              username: 1,
              fullName: 1,
              avatar: 1,
              coverImage: 1,
              channelDescription: 1,
              channelTags: 1,
            },
          },
        ],
      },
    },
    {
      $addFields: {
        channelInfo: { $first: "$channelInfo" },
      },
    },
    {
      $project: {
        _id: 0,
        channelInfo: 1,
        subscribedAt: "$createdAt",
      },
    },
  ]);
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        channels: subscriptions.map(sub => sub.channelInfo),
        totalResults: subscriptions.length,
      },
      "Subscribed channels fetched successfully"
    )
  );
});

//@Desc: Get all subscribers of a channel
//@route: GET /api/v1/channels/:channelId/subscribers
//@Access:Private

const getChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const channelIdToUse = channelId || req.user._id;
  if (!channelIdToUse) {
    throw new ApiError(400, "Channel ID is required");
  }
  let channelObjectId;
  try {
    channelObjectId = new mongoose.Types.ObjectId(channelIdToUse);
  } catch {
    throw new ApiError(400, "Invalid Channel ID");
  }
  const subscribers = await Subscription.aggregate([
    {
      $match: {
        channel: channelObjectId,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "subscriber",
        foreignField: "_id",
        as: "subscriberInfo",
        pipeline: [
          {
            $project: {
              username: 1,
              fullName: 1,
              avatar: 1,
            },
          },
        ],
      },
    },
    {
      $addFields: {
        subscriberInfo: { $first: "$subscriberInfo" },
      },
    },
    {
      $project: {
        _id: 0,
        subscriberInfo: 1,
        subscribedAt: "$createdAt",
      },
    },
  ]);
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        subscribers: subscribers.map(s => s.subscriberInfo),
        totalResults: subscribers.length,
      },
      "Channels subscribers fetched successfully"
    )
  );
});

//@Desc: Get videos from subscribed channels
//@route: GET /api/v1/subscriptions/videos
//@Access:Private
const getSubscriptionVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const subscriptions = await Subscription.find({ subscriber: req.user._id }).select('channel');
  const channelIds = subscriptions.map(sub => sub.channel);

  const videos = await Video.find({ 
    owner: { $in: channelIds },
    isPublished: true
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate("owner", "username fullName avatar");

  const totalVideos = await Video.countDocuments({ 
    owner: { $in: channelIds },
    isPublished: true
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalVideos / parseInt(limit)),
        totalVideos
      },
      "Subscription videos fetched successfully"
    )
  );
});

module.exports = {
  toggleSubscription,
  getChannelSubscribers,
  getUserSubscribedChannels,
  getSubscriptionVideos,
};
