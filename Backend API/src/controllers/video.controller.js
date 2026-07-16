const mongoose = require("mongoose");
const User = require("../models/user.model");
const Video = require("../models/video.model");
const Like = require("../models/like.model");
const Subscription = require("../models/subscription.model");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  deleteFromCloudinary,
  uploadToCloudinary,
} = require("../utils/cloudinary");
const ApiError = require("../utils/ApiError");

//@Desc:  Upload and publish a new video
//@route  POST /api/v1/videos
//@Access Private
const publishVideo = asyncHandler(async (req, res) => {
  const { title, description, category, tags, isPublished } = req.body;

  if (req.user?.isSuspended || req.user?.isBanned) {
    throw new ApiError(403, "You are suspended or banned and cannot upload videos");
  }

  // Validate required fields
  if (!title || !description || !category) {
    throw new ApiError(400, "Title, description, and category are required");
  }

  // Check if files are uploaded
  if (!req.files || !req.files.videoFile) {
    throw new ApiError(400, "Video file is required");
  }

  // Get file paths
  const videoLocalPath = req.files.videoFile[0]?.path;
  const thumbnailLocalPath = req.files.thumbnail ? req.files.thumbnail[0]?.path : null;

  if (!videoLocalPath) {
    throw new ApiError(400, "Video file is required");
  }

  // Upload video to Cloudinary
  const videoUpload = await uploadToCloudinary(videoLocalPath, "videos");

  if (!videoUpload) {
    throw new ApiError(500, "Error uploading video");
  }

  // Upload thumbnail to Cloudinary if provided
  let thumbnailUpload = null;
  if (thumbnailLocalPath) {
    thumbnailUpload = await uploadToCloudinary(
      thumbnailLocalPath,
      "thumbnails"
    );

    if (!thumbnailUpload) {
      // Delete uploaded video if thumbnail upload fails
      await deleteFromCloudinary(videoUpload.public_id, "video");
      throw new ApiError(500, "Error uploading thumbnail");
    }
  }

  // Create video document
  const parsedTags = tags
    ? (() => {
        try {
          return JSON.parse(tags);
        } catch {
          throw new ApiError(400, "Invalid tags format");
        }
      })()
    : [];

  const thumbnailData = thumbnailUpload ? {
    public_id: thumbnailUpload.public_id,
    url: thumbnailUpload.secure_url,
  } : {
    public_id: videoUpload.public_id,
    url: videoUpload.secure_url.replace(/\.[^/.]+$/, '.jpg'),
  };

  let video;
  try {
    video = await Video.create({
      title,
      description,
      videoFile: {
        public_id: videoUpload.public_id,
        url: videoUpload.secure_url,
      },
      ...(thumbnailData && { thumbnail: thumbnailData }),
      duration: videoUpload.duration || 0,
      owner: req.user._id,
      category,
      tags: Array.isArray(parsedTags) ? parsedTags : [],
      isPublished: isPublished === "true" || isPublished === true,
    });
  } catch (error) {
    await deleteFromCloudinary(videoUpload.public_id, "video");
    if (thumbnailUpload) {
      await deleteFromCloudinary(thumbnailUpload.public_id);
    }
    throw new ApiError(500, "Error creating video document: " + error.message);
  }

  // Return response
  return res
    .status(201)
    .json(new ApiResponse(201, video, "Video published successfully"));
});

//@Desc: Get all videos with filtering, sorting, and pagination
//@route  GET /api/v1/videos?page=1&limit=10&query=tutorials&sortedBy=views&sortType=desc&userId=1234
//@Access Public

const getAllVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query;

  const matchStage = { isPublished: true };

  // If current user is requesting their own videos, don't restrict to published only
  if (req.user && userId && req.user._id.toString() === userId.toString()) {
    delete matchStage.isPublished;
  }

  if (userId) {
    matchStage.owner = new mongoose.Types.ObjectId(userId);
  }
  if (query) {
    matchStage.$or = [
      { title: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
      { tags: { $in: [new RegExp(query, "i")] } },
    ];
  }

  const totalResults = await Video.countDocuments(matchStage);

  const pipeline = [];
  pipeline.push({ $match: matchStage });

  pipeline.push(
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner",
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
        owner: { $first: "$owner" },
      },
    },
    {
      $match: {
        "owner.isBanned": { $ne: true }
      }
    }
  );

  if (sortBy && sortType) {
    pipeline.push({
      $sort: {
        [sortBy]: sortType === "asc" ? 1 : -1,
      },
    });
  } else {
    pipeline.push({
      $sort: {
        createdAt: -1,
      },
    });
  }

  pipeline.push(
    {
      $skip: (Number(page) - 1) * Number(limit),
    },
    {
      $limit: Number(limit),
    }
  );

  const videos = await Video.aggregate(pipeline);
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        totalResults,
        currentPage: Number(page),
        totalPages: Math.ceil(totalResults / Number(limit)),
      },
      "Videos fetched successfully"
    )
  );
});

//@Desc:  Get video details by ID and increment view count
//@route  GET /api/v1/videos/:videoId
//@Access Public
const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!videoId) {
    throw new ApiError(400, "Video Id is required");
  }
  //Find the video and update views
  const video = await Video.findByIdAndUpdate(
    videoId,
    {
      $inc: { views: 1 },
    },
    { new: true }
  ).populate("owner", "username fullName avatar isBanned");
  if (!video) {
    throw new ApiError(404, "Video not found");
  }
  if (video.owner?.isBanned) {
    throw new ApiError(403, "This video's channel has been banned");
  }

  // Calculate owner subscriber count
  const ownerId = video.owner._id || video.owner;
  const subscriberCount = await Subscription.countDocuments({ channel: ownerId });

  // Check if current user is subscribed and has liked
  let isSubscribed = false;
  let isLiked = false;

  if (req.user) {
    // Add to user's watch history
    await User.findByIdAndUpdate(
      req.user._id,
      {
        $addToSet: { watchHistory: videoId },
      },
      { new: true }
    );

    const [sub, like] = await Promise.all([
      Subscription.findOne({ subscriber: req.user._id, channel: ownerId }),
      Like.findOne({ video: videoId, likedBy: req.user._id }),
    ]);

    isSubscribed = !!sub;
    isLiked = !!like;
  }

  // Convert video to object and add fields
  const videoObj = video.toObject();
  if (videoObj.owner && typeof videoObj.owner === "object") {
    videoObj.owner.subscriberCount = subscriberCount;
  }
  videoObj.isSubscribed = isSubscribed;
  videoObj.isLiked = isLiked;

  return res
    .status(200)
    .json(new ApiResponse(200, videoObj, "Video fetched successfully"));
});

//@Desc: Update video details and thumbnail
//@route  PATCH /api/v1/videos/:videoId
//@Access Private
const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { title, description, category, tags, isPublished } = req.body;
  if (!videoId) {
    throw new ApiError(400, "Video ID is required");
  }
  //Check if video exists and belongs to user
  const video = await Video.findOne({
    _id: videoId,
    owner: req.user._id,
  });
  if (!video) {
    throw new ApiError(400, "Video not found or you don't have permission");
  }
  //Update thumbnail if uploaded
  let thumbnailUpdate = {};
  if (req.file) {
    const thumbnailLocalPath = req.file.path;
      //Upload new thumbnail
      const thumbnailUpload = await uploadToCloudinary(
        thumbnailLocalPath,
        "youtube/thumbnails"
      );
      if (!thumbnailUpload) {
        throw new ApiError(500, "Error uploading thumbnail");
      }
      
      //Delete the old thumbnail only after successful upload of the new one
      if (video?.thumbnail?.public_id) {
        await deleteFromCloudinary(video.thumbnail.public_id);
      }

      thumbnailUpdate = {
        thumbnail: {
          public_id: thumbnailUpload.public_id,
          url: thumbnailUpload.secure_url,
        },
      };
  }
  //Update video details
  const parsedTags = tags
    ? (() => {
        try {
          const parsed = JSON.parse(tags);
          return Array.isArray(parsed) ? parsed : video.tags;
        } catch {
          return video.tags;
        }
      })()
    : video.tags;

  const updateVideo = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        title: title || video.title,
        description: description || video.description,
        category: category || video.category,
        isPublished:
          isPublished !== undefined ? (isPublished === "true" || isPublished === true) : video.isPublished,
        tags: parsedTags,
        ...thumbnailUpdate,
      },
    },
    { new: true }
  ).populate("owner", "username fullName avatar");
  return res
    .status(200)
    .json(new ApiResponse(200, updateVideo, "Video updated successfully"));
});

//@Desc:   Delete a video and its associated files
//@route  DELETE /api/v1/videos/:videoId
//@Access Private
const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(400, "Video ID is required");
  }

  // Check if video exists and belongs to user
  const video = await Video.findOne({
    _id: videoId,
    owner: req.user._id,
  });

  if (!video) {
    throw new ApiError(404, "Video not found or you don't have permission");
  }

  // Delete video from Cloudinary
  if (video.videoFile?.public_id) {
    await deleteFromCloudinary(video.videoFile.public_id, "video");
  }

  // Delete thumbnail from Cloudinary
  if (video.thumbnail?.public_id) {
    await deleteFromCloudinary(video.thumbnail.public_id);
  }

  // Delete video from database
  await Video.findByIdAndDelete(videoId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Video deleted successfully"));
});

//!@Desc:  Toggle video publish status (publish/unpublish)
//@route  DELETE /api/v1/videos/:videoId
//@Access Private
const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(400, "Video ID is required");
  }

  // Check if video exists and belongs to user
  const video = await Video.findOne({
    _id: videoId,
    owner: req.user._id,
  });

  if (!video) {
    throw new ApiError(404, "Video not found or you don't have permission");
  }
  //Toggle publish status
  const updateVideo = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: { isPublished: !video.isPublished },
    },
    { new: true }
  ).populate("owner", "username fullName avatar");
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        updateVideo,
        `Video ${
          updateVideo.isPublished ? "published" : "unpublished"
        } successfully`
      )
    );
});

//!@Desc:   Generate sharing links for a video
//@route  DELETE /api/v1/videos/:videoId
//@Access Private
const shareVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { platform = "general" } = req.query;
  if (!videoId) {
    throw new ApiError(400, "Video ID is required");
  }
  //Get video details
  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }
  //Generate share link
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  const videoUrl = `${baseUrl}/api/videos/${videoId}`;
  //Generate platform specific links
  let shareLinks = {
    direct: videoUrl,
    clipboard: videoUrl,
  };
  //Add platform-specific share links
  switch (platform.toLowerCase()) {
    case "facebook":
      shareLinks.facebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        videoUrl
      )}`;
      break;

    case "twitter":
      shareLinks.twitter = `https://www.twiter.com/intent/tweet?url=${encodeURIComponent(
        videoUrl
      )}&text=${encodeURIComponent(video.title)}`;
      break;

    case "whatsapp":
      shareLinks.whatsapp = `https://api.whatsapp.com/send?text=${encodeURIComponent(
        video.title + " " + videoUrl
      )}&text=${encodeURIComponent(video.title)}`;
      break;

    case "linkedin":
      shareLinks.linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        videoUrl
      )}`;
      break;

    case "telegram":
      shareLinks.telegram = `https://t.me/share/url?url=${encodeURIComponent(
        videoUrl
      )}&text=${encodeURIComponent(video.title)}`;
      break;

    case "reddit":
      shareLinks.reddit = `https://reddit.com/submit?url=${encodeURIComponent(
        videoUrl
      )}&title=${encodeURIComponent(video.title)}`;
      break;
    default:
      //For "general, include all share links"
      shareLinks = {
        ...shareLinks,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          videoUrl
        )}`,
        twitter: `https://www.twiter.com/intent/tweet?url=${encodeURIComponent(
          videoUrl
        )}&text=${encodeURIComponent(video.title)}`,

        whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(
          video.title + " " + videoUrl
        )}&text=${encodeURIComponent(video.title)}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          videoUrl
        )}`,

        telegram: `https://t.me/share/url?url=${encodeURIComponent(
          videoUrl
        )}&text=${encodeURIComponent(video.title)}`,

        reddit: `https://reddit.com/submit?url=${encodeURIComponent(
          videoUrl
        )}&title=${encodeURIComponent(video.title)}`,
      };
      break;
  }
  //Increment the share count (optional)
  await Video.findByIdAndUpdate(videoId, { $inc: { shares: 1 } });
  //Send response
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videoId,
        videoTitle: video.title,
        thumbnail: video.thumbnail,
        shareLinks,
      },
      "Video share links generated successfully"
    )
  );
});

module.exports = {
  getAllVideos,
  publishVideo,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
  shareVideo,
};
