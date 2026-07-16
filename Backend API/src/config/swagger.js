const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "🎬 YouTube Clone API",
      version: "1.0.0",
      description:
        "A production-ready RESTful API that simulates the backend architecture of large-scale video sharing platforms like YouTube. Built with Node.js, Express.js, MongoDB, JWT Authentication, and Cloudinary.\n\n**Author:** Khalaf Hussein\n\n**Features:**\n- 🔐 JWT Authentication (Access + Refresh Tokens)\n- 📹 Video Upload & Management (Cloudinary)\n- 📺 Channel Management & Analytics\n- 💬 Comments & Replies (Nested)\n- ❤️ Like/Unlike System (Videos & Comments)\n- 🔔 Notification System\n- 📋 Playlist Management\n- 🔗 Subscription System\n- 📊 Channel Analytics Dashboard",
      contact: {
        name: "Khalaf Hussein",
        url: "https://github.com/khalaf-droid/Youtube-Clone",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: "http://localhost:{port}/api/v1",
        description: "Development Server",
        variables: {
          port: {
            default: process.env.PORT || "8000",
            description: "Server port",
          },
        },
      },
    ],
    tags: [
      {
        name: "Auth",
        description: "User registration, login, logout, and token management",
      },
      {
        name: "Users",
        description:
          "User profile management, avatar, cover image, and watch history",
      },
      {
        name: "Channels",
        description:
          "Channel information, customization, videos, and share links",
      },
      {
        name: "Channel Analytics",
        description: "Channel analytics overview and detailed stats",
      },
      {
        name: "Videos",
        description:
          "Video publishing, retrieval, updating, deletion, and sharing",
      },
      {
        name: "Comments",
        description: "Video comments and nested replies",
      },
      {
        name: "Likes",
        description: "Like/unlike toggle for videos and comments",
      },
      {
        name: "Playlists",
        description: "Playlist CRUD and video management within playlists",
      },
      {
        name: "Subscriptions",
        description: "Channel subscription toggle and subscriber management",
      },
      {
        name: "Notifications",
        description: "User notification retrieval, read status, and deletion",
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description:
            'JWT Access Token. Obtain from `/users/login`. Prefix with "Bearer ".',
        },
        CookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "accessToken",
          description: "JWT Access Token stored in HTTP-only cookie",
        },
      },
      schemas: {
        // ─── Base Response ───────────────────────────────
        ApiResponse: {
          type: "object",
          properties: {
            statusCode: { type: "integer", example: 200 },
            data: { type: "object" },
            message: { type: "string", example: "Success" },
            success: { type: "boolean", example: true },
          },
        },
        ApiError: {
          type: "object",
          properties: {
            statusCode: { type: "integer", example: 400 },
            data: { type: "null", nullable: true },
            message: { type: "string", example: "Something went wrong" },
            success: { type: "boolean", example: false },
            errors: {
              type: "array",
              items: { type: "string" },
            },
          },
        },

        // ─── CloudinaryFile ─────────────────────────────
        CloudinaryFile: {
          type: "object",
          properties: {
            public_id: {
              type: "string",
              example: "youtube/avatars/abc123",
            },
            url: {
              type: "string",
              format: "uri",
              example: "https://res.cloudinary.com/demo/image/upload/v1/youtube/avatars/abc123.jpg",
            },
          },
        },

        // ─── User ────────────────────────────────────────
        User: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              example: "665a1b2c3d4e5f6a7b8c9d0e",
            },
            username: { type: "string", example: "khalaf_dev" },
            email: {
              type: "string",
              format: "email",
              example: "khalaf@example.com",
            },
            fullName: { type: "string", example: "Khalaf Hussein" },
            avatar: { $ref: "#/components/schemas/CloudinaryFile" },
            coverImage: { $ref: "#/components/schemas/CloudinaryFile" },
            isVerified: { type: "boolean", example: false },
            channelDescription: {
              type: "string",
              example: "Tech tutorials and coding content",
            },
            channelTags: {
              type: "array",
              items: { type: "string" },
              example: ["tech", "coding", "tutorials"],
            },
            socialLinks: {
              type: "object",
              properties: {
                x: { type: "string", example: "https://x.com/khalaf" },
                instagram: {
                  type: "string",
                  example: "https://instagram.com/khalaf",
                },
                facebook: {
                  type: "string",
                  example: "https://facebook.com/khalaf",
                },
                website: { type: "string", example: "https://khalaf.dev" },
              },
            },
            notificationSettings: {
              type: "object",
              properties: {
                emailNotification: { type: "boolean", example: true },
                subscriptionActivity: { type: "boolean", example: true },
                commentActivity: { type: "boolean", example: true },
              },
            },
            isAdmin: { type: "boolean", example: false },
            createdAt: {
              type: "string",
              format: "date-time",
              example: "2025-01-15T10:30:00.000Z",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              example: "2025-06-20T14:45:00.000Z",
            },
          },
        },

        // ─── Video ───────────────────────────────────────
        Video: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              example: "665b2c3d4e5f6a7b8c9d0e1f",
            },
            videoFile: { $ref: "#/components/schemas/CloudinaryFile" },
            thumbnail: { $ref: "#/components/schemas/CloudinaryFile" },
            title: {
              type: "string",
              example: "Building a REST API with Node.js",
            },
            description: {
              type: "string",
              example: "Learn how to build a production-ready REST API",
            },
            duration: { type: "number", example: 1245.5 },
            views: { type: "integer", example: 15420 },
            likes: { type: "integer", example: 892 },
            shares: { type: "integer", example: 156 },
            isPublished: { type: "boolean", example: true },
            owner: {
              oneOf: [
                { type: "string", example: "665a1b2c3d4e5f6a7b8c9d0e" },
                { $ref: "#/components/schemas/UserSummary" },
              ],
            },
            category: { type: "string", example: "Education" },
            tags: {
              type: "array",
              items: { type: "string" },
              example: ["nodejs", "api", "tutorial"],
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },

        // ─── Comment ─────────────────────────────────────
        Comment: {
          type: "object",
          properties: {
            _id: { type: "string", example: "665c3d4e5f6a7b8c9d0e1f2a" },
            content: {
              type: "string",
              example: "Great tutorial! Very helpful.",
            },
            video: { type: "string", example: "665b2c3d4e5f6a7b8c9d0e1f" },
            owner: { $ref: "#/components/schemas/UserSummary" },
            parentComment: {
              type: "string",
              nullable: true,
              example: null,
            },
            repliesCount: { type: "integer", example: 3 },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },

        // ─── Like ────────────────────────────────────────
        Like: {
          type: "object",
          properties: {
            _id: { type: "string" },
            video: { type: "string", nullable: true },
            comment: { type: "string", nullable: true },
            likedBy: { $ref: "#/components/schemas/UserSummary" },
            createdAt: { type: "string", format: "date-time" },
          },
        },

        // ─── Playlist ───────────────────────────────────
        Playlist: {
          type: "object",
          properties: {
            _id: { type: "string", example: "665d4e5f6a7b8c9d0e1f2a3b" },
            name: { type: "string", example: "My Favorites" },
            description: {
              type: "string",
              example: "A collection of my favorite videos",
            },
            videos: {
              type: "array",
              items: { $ref: "#/components/schemas/Video" },
            },
            owner: { type: "string" },
            isPublic: { type: "boolean", example: true },
            videoCount: { type: "integer", example: 12 },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },

        // ─── Notification ───────────────────────────────
        Notification: {
          type: "object",
          properties: {
            _id: { type: "string" },
            recipient: { type: "string" },
            sender: { $ref: "#/components/schemas/UserSummary" },
            type: {
              type: "string",
              enum: ["SUBSCRIPTION", "COMMENT", "REPLY", "VIDEO"],
              example: "COMMENT",
            },
            content: {
              type: "string",
              example: "Khalaf commented on your video",
            },
            read: { type: "boolean", example: false },
            createdAt: { type: "string", format: "date-time" },
          },
        },

        // ─── Subscription ───────────────────────────────
        Subscription: {
          type: "object",
          properties: {
            _id: { type: "string" },
            subscriber: { type: "string" },
            channel: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
          },
        },

        // ─── Channel Analytics ──────────────────────────
        ChannelAnalytics: {
          type: "object",
          properties: {
            _id: { type: "string" },
            channel: { type: "string" },
            totalView: { type: "integer", example: 125000 },
            totalScribers: { type: "integer", example: 4500 },
            totalVideos: { type: "integer", example: 85 },
            totalLikes: { type: "integer", example: 12000 },
            totalComments: { type: "integer", example: 3200 },
            dailyStats: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  date: { type: "string", format: "date-time" },
                  views: { type: "integer", example: 450 },
                  subscribersGained: { type: "integer", example: 12 },
                  subscribersLost: { type: "integer", example: 2 },
                  likes: { type: "integer", example: 85 },
                  comments: { type: "integer", example: 23 },
                },
              },
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },

        // ─── Helpers ────────────────────────────────────
        UserSummary: {
          type: "object",
          properties: {
            _id: { type: "string", example: "665a1b2c3d4e5f6a7b8c9d0e" },
            username: { type: "string", example: "khalaf_dev" },
            fullName: { type: "string", example: "Khalaf Hussein" },
            avatar: { $ref: "#/components/schemas/CloudinaryFile" },
          },
        },
        PaginationMeta: {
          type: "object",
          properties: {
            totalResults: { type: "integer", example: 150 },
            currentPage: { type: "integer", example: 1 },
            totalPages: { type: "integer", example: 15 },
          },
        },
      },
      parameters: {
        PageParam: {
          name: "page",
          in: "query",
          schema: { type: "integer", default: 1, minimum: 1 },
          description: "Page number for pagination",
        },
        LimitParam: {
          name: "limit",
          in: "query",
          schema: { type: "integer", default: 10, minimum: 1, maximum: 100 },
          description: "Number of results per page",
        },
      },
    },
  },
  apis: ["./src/swagger/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
