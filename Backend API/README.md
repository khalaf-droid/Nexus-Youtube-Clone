<div align="center">

# YouTube Clone — Backend API

### Production-grade RESTful API for a video sharing platform

[![Node.js](https://img.shields.io/badge/Node.js-v20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-v5.1-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8.15-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media_CDN-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Swagger](https://img.shields.io/badge/Swagger-OpenAPI_3.0-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](http://localhost:8000/api-docs)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Live API Documentation](#live-api-documentation)
- [System Architecture](#system-architecture)
- [Entity Relationship Diagram](#entity-relationship-diagram)
- [Authentication Flow](#authentication-flow)
- [Request Lifecycle](#request-lifecycle)
- [Tech Stack](#tech-stack)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)

---

## Overview

A full-scale backend API that replicates the core functionality of large-scale video sharing platforms. Built on a clean MVC architecture, it covers user authentication, media uploads to Cloudinary, MongoDB aggregation pipelines, nested comment threading, real-time notification dispatch, channel analytics, and interactive Swagger documentation.

---

## Live API Documentation

Once the server is running, open:

```
http://localhost:8000/api-docs
```

All 44 endpoints are documented with full request schemas, response definitions, JWT auth integration, file upload support, and live "Try it out" execution.

---

## System Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                │
│                  (Browser / Mobile / Swagger UI / Postman)               │
└────────────────────────────────┬─────────────────────────────────────────┘
                                 │  HTTP Request
                                 ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                            EXPRESS SERVER                                │
│                         http://localhost:8000                            │
├──────────────────────────────────────────────────────────────────────────┤
│  Global Middleware                                                        │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐ │
│  │ cookieParser│  │ express.json│  │  CORS Config │  │  Swagger UI   │ │
│  └─────────────┘  └─────────────┘  └──────────────┘  └───────────────┘ │
└────────────────────────────────┬─────────────────────────────────────────┘
                                 │
                                 ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                             ROUTER LAYER  /api/v1/*                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │  /users  │ │/channels │ │ /videos  │ │/comments │ │ /playlists   │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────────┐                     │
│  │  /likes  │ │  /notif. │ │    /subscriptions    │                     │
│  └──────────┘ └──────────┘ └──────────────────────┘                     │
└────────────────────────────────┬─────────────────────────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
                    ▼                         ▼
        ┌───────────────────┐    ┌────────────────────────┐
        │  Auth Middleware  │    │   Multer Middleware     │
        │  (verifyJWT)      │    │  (image/video filter,  │
        │                   │    │   100MB limit)          │
        └─────────┬─────────┘    └───────────┬────────────┘
                  │                          │
                  └────────────┬─────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                          CONTROLLER LAYER                                │
│  ┌───────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐  │
│  │   user    │ │  video   │ │ channel  │ │ comment  │ │   playlist  │  │
│  └───────────┘ └──────────┘ └──────────┘ └──────────┘ └─────────────┘  │
│  ┌───────────┐ ┌──────────┐ ┌────────────────────────┐                  │
│  │   like    │ │  notif.  │ │  channelAnalytic       │                  │
│  └───────────┘ └──────────┘ └────────────────────────┘                  │
└────────────────────────────────┬─────────────────────────────────────────┘
                                 │
              ┌──────────────────┴──────────────────┐
              │                                     │
              ▼                                     ▼
┌─────────────────────────┐           ┌─────────────────────────────┐
│      MONGOOSE MODELS    │           │         UTILITIES            │
│  User, Video, Comment   │           │  cloudinary.js  (upload /   │
│  Like, Subscription     │           │  delete via Cloudinary SDK) │
│  Playlist, Notification │           │  ApiResponse.js             │
│  ChannelAnalytic        │           │  ApiError.js                │
└────────────┬────────────┘           │  asyncHandler.js            │
             │                        └─────────────────────────────┘
             ▼
┌─────────────────────────┐           ┌─────────────────────────────┐
│        MONGODB          │           │         CLOUDINARY           │
│  (local / Atlas)        │           │  Images: avatars, covers,   │
│  Collections:           │           │          thumbnails          │
│  users, videos,         │           │  Videos: video files        │
│  comments, likes,       │           └─────────────────────────────┘
│  subscriptions,         │
│  playlists,             │
│  notifications,         │
│  channelanalytics       │
└─────────────────────────┘
```

---

## Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string username UK
        string email UK
        string password
        string fullName
        object avatar
        object coverImage
        ObjectId[] watchHistory FK
        string refreshToken
        string channelDescription
        string[] channelTags
        object socialLinks
        object notificationSettings
        boolean isVerified
        boolean isAdmin
    }

    VIDEO {
        ObjectId _id PK
        object videoFile
        object thumbnail
        string title
        string description
        number duration
        number views
        number likes
        number shares
        boolean isPublished
        ObjectId owner FK
        string category
        string[] tags
    }

    COMMENT {
        ObjectId _id PK
        string content
        ObjectId video FK
        ObjectId owner FK
        ObjectId parentComment FK
    }

    LIKE {
        ObjectId _id PK
        ObjectId video FK
        ObjectId comment FK
        ObjectId likedBy FK
    }

    SUBSCRIPTION {
        ObjectId _id PK
        ObjectId subscriber FK
        ObjectId channel FK
    }

    PLAYLIST {
        ObjectId _id PK
        string name
        string description
        ObjectId[] videos FK
        ObjectId owner FK
        boolean isPublic
    }

    NOTIFICATION {
        ObjectId _id PK
        ObjectId recipient FK
        ObjectId sender FK
        string type
        string content
        boolean read
    }

    CHANNELANALYTIC {
        ObjectId _id PK
        ObjectId channel FK
        number totalView
        number totalScribers
        number totalVideos
        number totalLikes
        number totalComments
        object[] dailyStats
    }

    USER ||--o{ VIDEO : "owns"
    USER ||--o{ COMMENT : "writes"
    USER ||--o{ LIKE : "creates"
    USER ||--o{ PLAYLIST : "owns"
    USER ||--o{ SUBSCRIPTION : "subscribes as subscriber"
    USER ||--o{ SUBSCRIPTION : "is subscribed as channel"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ NOTIFICATION : "sends"
    USER ||--|| CHANNELANALYTIC : "has analytics"
    USER }o--o{ VIDEO : "watches (history)"

    VIDEO ||--o{ COMMENT : "has"
    VIDEO ||--o{ LIKE : "receives"
    VIDEO }o--o{ PLAYLIST : "belongs to"

    COMMENT ||--o{ COMMENT : "has replies (parentComment)"
    COMMENT ||--o{ LIKE : "receives"
```

---

## Authentication Flow

```
┌──────────┐                ┌──────────────┐              ┌──────────────┐
│  Client  │                │  Auth Route  │              │   MongoDB    │
└────┬─────┘                └──────┬───────┘              └──────┬───────┘
     │                             │                             │
     │  POST /users/login          │                             │
     │  { email, password }        │                             │
     │────────────────────────────►│                             │
     │                             │  Find user by email         │
     │                             │────────────────────────────►│
     │                             │◄────────────────────────────│
     │                             │  bcrypt.compare(password)   │
     │                             │                             │
     │                             │  Generate Access Token      │
     │                             │  (expires: 1 day)           │
     │                             │                             │
     │                             │  Generate Refresh Token     │
     │                             │  (expires: 10 days)         │
     │                             │                             │
     │                             │  Save refreshToken in DB    │
     │                             │────────────────────────────►│
     │                             │                             │
     │  { accessToken,             │                             │
     │    refreshToken,            │                             │
     │    user }                   │                             │
     │◄────────────────────────────│                             │
     │  Set-Cookie: accessToken    │                             │
     │  Set-Cookie: refreshToken   │                             │
     │                             │                             │
     │  GET /protected-route       │                             │
     │  Authorization: Bearer <AT> │                             │
     │────────────────────────────►│                             │
     │                             │  jwt.verify(token)          │
     │                             │  Attach user to req         │
     │                             │                             │
     │  200 OK + data              │                             │
     │◄────────────────────────────│                             │
     │                             │                             │
     │  POST /users/refresh-token  │                             │
     │  { refreshToken }           │                             │
     │────────────────────────────►│                             │
     │                             │  Verify RT + find in DB     │
     │                             │────────────────────────────►│
     │                             │  Generate new AT + RT       │
     │                             │  Save new RT in DB          │
     │                             │────────────────────────────►│
     │  { new accessToken,         │                             │
     │    new refreshToken }       │                             │
     │◄────────────────────────────│                             │
```

---

## Request Lifecycle

```
HTTP Request
    │
    ▼
cookieParser()          ← Parse cookies from request headers
    │
    ▼
express.json()          ← Parse JSON body
    │
    ▼
Router match            ← Match URL pattern to registered route
    │
    ├─── Public route ──────────────────────────────┐
    │                                               │
    └─── Protected route                            │
              │                                     │
              ▼                                     │
         verifyJWT()                                │
         ┌─────────────────────────┐                │
         │ 1. Read token from      │                │
         │    cookie OR header     │                │
         │ 2. jwt.verify()         │                │
         │ 3. Find user in DB      │                │
         │ 4. Attach to req.user   │                │
         └──────────┬──────────────┘                │
                    │                               │
                    ▼                               │
         Multer (if file upload)                    │
         ┌─────────────────────────┐                │
         │ 1. Check MIME type      │                │
         │    (image/* or video/*) │                │
         │ 2. Save to ./uploads/   │                │
         │ 3. Attach to req.files  │                │
         └──────────┬──────────────┘                │
                    │                               │
                    └───────────────────────────────┘
                                    │
                                    ▼
                           Controller Function
                           ┌────────────────────────────┐
                           │ asyncHandler wrapper        │
                           │ (auto try/catch)            │
                           │                             │
                           │ 1. Validate inputs          │
                           │ 2. Business logic           │
                           │ 3. DB operations (Mongoose) │
                           │ 4. Cloudinary ops (if file) │
                           │ 5. Send ApiResponse()       │
                           └────────────────────────────┘
                                    │
                           ┌────────┴────────┐
                           │                 │
                           ▼                 ▼
                      Success           Error thrown
                    ApiResponse()      ApiError(status, msg)
                    { statusCode,           │
                      data,                 ▼
                      message,        errorHandler
                      success: true } middleware
                                      { success: false,
                                        message,
                                        stack (dev only) }
```

---

## Video Upload Flow

```
Client
  │
  │  POST /api/v1/videos
  │  multipart/form-data:
  │  { title, description, category, tags, videoFile, thumbnail }
  │
  ▼
verifyJWT ──────────────────────────── Unauthorized → 401
  │
  ▼
Multer middleware
  ├── Validates MIME type (video/* and image/* only)
  ├── Saves videoFile  → ./uploads/videoFile-<timestamp>.mp4
  └── Saves thumbnail  → ./uploads/thumbnail-<timestamp>.jpg
  │
  ▼
video.controller.js → publishVideo()
  │
  ├── uploadToCloudinary(videoFile.path, "youtube/videos")
  │     └── Returns { public_id, secure_url, duration }
  │
  ├── uploadToCloudinary(thumbnail.path, "youtube/thumbnails")
  │     └── Returns { public_id, secure_url }
  │
  ├── Delete temp files from ./uploads/
  │
  ├── Video.create({ videoFile, thumbnail, title, description,
  │                  duration, owner: req.user._id, category, tags })
  │
  └── ApiResponse(201, video, "Video published successfully")
```

---

## Notification Trigger Map

```
Action                          Notification Sent To
─────────────────────────────   ─────────────────────────────────
User A subscribes to User B  →  User B (type: SUBSCRIPTION)
User A comments on Video     →  Video owner (type: COMMENT)
User A replies to Comment    →  Comment owner (type: REPLY)
User A publishes a Video     →  All subscribers of User A (type: VIDEO)
```

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Runtime | Node.js | v20+ | JavaScript runtime |
| Framework | Express.js | v5.1.0 | HTTP server and routing |
| Database | MongoDB + Mongoose | Mongoose v8.15 | Data persistence and ODM |
| Authentication | JSON Web Tokens | jsonwebtoken | Stateless auth |
| Media Storage | Cloudinary | v2 SDK | Image and video CDN |
| File Uploads | Multer | Latest | Multipart/form-data handling |
| API Docs | Swagger UI + swagger-jsdoc | OpenAPI 3.0.3 | Interactive documentation |
| Dev Server | Nodemon | Latest | Auto-restart on changes |
| Password Hashing | bcrypt | Latest | Secure password storage |
| Pagination | mongoose-aggregate-paginate-v2 | Latest | Efficient cursor pagination |

---

## API Reference

> Base URL: `http://localhost:8000/api/v1`

### Auth

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/users/register` | Register new user (+ avatar, cover upload) | No |
| POST | `/users/login` | Login and receive tokens | No |
| POST | `/users/logout` | Logout and clear tokens | Yes |
| POST | `/users/refresh-token` | Rotate access/refresh tokens | No |
| POST | `/users/request-reset-password` | Trigger password reset email | No |
| POST | `/users/reset-password/:token` | Confirm password reset | No |

### Users

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/users/current-user` | Get current user profile | Yes |
| PATCH | `/users/change-password` | Change password | Yes |
| PATCH | `/users/update-account` | Update name/email | Yes |
| PATCH | `/users/avatar` | Upload new avatar | Yes |
| PATCH | `/users/cover-image` | Upload new cover image | Yes |
| GET | `/users/c/:username` | Get public channel profile | No |
| GET | `/users/history` | Get paginated watch history | Yes |

### Channels

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/channels/:username` | Get channel info | No |
| GET | `/channels/:username/videos` | Get paginated channel videos | No |
| GET | `/channels/:username/share` | Get channel share link | No |
| PATCH | `/channels/update` | Update channel customization | Yes |
| PATCH | `/channels/notification-settings` | Update notification preferences | Yes |
| GET | `/channels/analytics/overview` | Get channel analytics summary | Yes |
| GET | `/channels/analytics/details/:channelId` | Get analytics with date range | Yes |

### Videos

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/videos` | Get all videos (search/filter/sort/paginate) | No |
| POST | `/videos` | Upload new video + thumbnail | Yes |
| GET | `/videos/:videoId` | Get video by ID (increments views) | Yes |
| PATCH | `/videos/:videoId` | Update video metadata/thumbnail | Yes |
| DELETE | `/videos/:videoId` | Delete video + Cloudinary files | Yes |
| PATCH | `/videos/toggle-publish/:videoId` | Toggle publish status | Yes |
| GET | `/videos/:videoId/share` | Generate platform share links | No |

### Comments

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/comments/video/:videoId` | Get paginated top-level comments | No |
| POST | `/comments/video/:videoId` | Add comment or reply | Yes |
| GET | `/comments/:commentId/replies` | Get paginated replies | No |
| PATCH | `/comments/:commentId` | Update own comment | Yes |
| DELETE | `/comments/:commentId` | Delete comment + all replies | Yes |

### Likes

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/likes/toggle/video/:videoId` | Toggle video like | Yes |
| POST | `/likes/toggle/comment/:commentId` | Toggle comment like | Yes |
| GET | `/likes/videos` | Get current user's liked videos | Yes |
| GET | `/likes/videos/:videoId` | Get users who liked a video | Yes |
| GET | `/likes/comment/:commentId` | Get users who liked a comment | Yes |

### Playlists

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/playlists` | Create a playlist | Yes |
| GET | `/playlists/user` | Get own playlists | Yes |
| GET | `/playlists/user/:userId` | Get user's public playlists | Yes |
| GET | `/playlists/:playlistId` | Get playlist details | Yes |
| PATCH | `/playlists/:playlistId` | Update playlist | Yes |
| DELETE | `/playlists/:playlistId` | Delete playlist | Yes |
| POST | `/playlists/:playlistId/add/:videoId` | Add video to playlist | Yes |
| PATCH | `/playlists/:playlistId/remove/:videoId` | Remove video from playlist | Yes |

### Subscriptions

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/subscriptions/toggle/:channelId` | Subscribe/Unsubscribe | Yes |
| GET | `/subscriptions/user/channels` | Get own subscribed channels | Yes |
| GET | `/subscriptions/user/:subscriberId/channels` | Get a user's subscribed channels | Yes |
| GET | `/subscriptions/channel/subscribers` | Get own channel's subscribers | Yes |
| GET | `/subscriptions/channel/:channelId/subscribers` | Get a channel's subscribers | Yes |

### Notifications

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/notifications` | Get paginated notifications | Yes |
| PATCH | `/notifications/mark-all-read` | Mark all notifications as read | Yes |
| PATCH | `/notifications/:notificationId` | Mark single notification as read | Yes |
| DELETE | `/notifications/:notificationId` | Delete a notification | Yes |

---

## Data Models

| Model | Key Fields | Notes |
|---|---|---|
| User | username, email, avatar, coverImage, watchHistory, notificationSettings | bcrypt password, JWT refresh token stored in DB |
| Video | videoFile, thumbnail, title, views, likes, isPublished, tags | Full-text search index, aggregate pagination |
| Comment | content, video, owner, parentComment | Self-referential for nested replies |
| Like | video / comment, likedBy | Compound index prevents duplicate likes |
| Subscription | subscriber, channel | Compound index prevents duplicate subscriptions |
| Playlist | name, videos[], owner, isPublic | Many-to-many with Video |
| Notification | recipient, sender, type, read | Types: SUBSCRIPTION, COMMENT, REPLY, VIDEO |
| ChannelAnalytic | totalViews, totalSubscribers, dailyStats[] | Cumulative totals + daily time-series array |

---

## Quick Start

**Prerequisites:** Node.js v20+, MongoDB, Cloudinary account

```bash
# Clone the repository
git clone https://github.com/khalaf-droid/Youtube-Clone.git
cd "Youtube-Clone/Backend API"

# Install dependencies
npm install

# Create and fill environment variables
cp .env.example .env

# Start development server
npm run dev
```

Server:      `http://localhost:8000`  
Swagger UI:  `http://localhost:8000/api-docs`

---

## Environment Variables

```env
PORT=8000
NODE_ENV=development

MONGODB_URI=mongodb://localhost:27017/youtube-clone

ACCESS_TOKEN_SECRET=your_access_token_secret_here
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CORS_ORIGIN=*
```

---

## Project Structure

```
Backend API/
├── src/
│   ├── config/
│   │   ├── appConfig.js            # Centralized environment config
│   │   ├── db.js                   # MongoDB connection
│   │   └── swagger.js              # OpenAPI 3.0 spec + schemas
│   ├── controllers/
│   │   ├── user.controller.js
│   │   ├── video.controller.js
│   │   ├── channel.controller.js
│   │   ├── comment.controller.js
│   │   ├── like.controller.js
│   │   ├── playlist.controller.js
│   │   ├── subscription.controller.js
│   │   ├── notification.controller.js
│   │   └── channelAnalytic.controller.js
│   ├── middlewares/
│   │   ├── auth.middleware.js       # verifyJWT
│   │   ├── multer.middleware.js     # File upload (images & videos only, 100MB)
│   │   └── error.middleware.js      # Global error handler
│   ├── models/
│   │   ├── user.model.js
│   │   ├── video.model.js
│   │   ├── comment.model.js
│   │   ├── like.model.js
│   │   ├── playlist.model.js
│   │   ├── subscription.model.js
│   │   ├── notification.model.js
│   │   └── channelAnalytic.model.js
│   ├── routes/
│   │   ├── user.routes.js
│   │   ├── video.routes.js
│   │   ├── channel.routes.js
│   │   ├── comment.routes.js
│   │   ├── like.routes.js
│   │   ├── playlist.routes.js
│   │   ├── susbscription.routes.js
│   │   └── notitication.routes.js
│   ├── swagger/
│   │   ├── auth.swagger.js
│   │   ├── users.swagger.js
│   │   ├── videos.swagger.js
│   │   ├── channels.swagger.js
│   │   ├── comments.swagger.js
│   │   ├── likes.swagger.js
│   │   ├── playlists.swagger.js
│   │   ├── subscriptions.swagger.js
│   │   └── notifications.swagger.js
│   ├── utils/
│   │   ├── ApiError.js             # Custom error class
│   │   ├── ApiResponse.js          # Standardized response wrapper
│   │   ├── asyncHandler.js         # Async try/catch wrapper
│   │   └── cloudinary.js           # Upload and delete helpers
│   └── server.js                   # Express app entry point
├── uploads/                        # Temp local storage (gitignored)
├── .env                            # Environment variables (gitignored)
├── .env.example
├── package.json
└── README.md
```

---

## License

MIT License — see [LICENSE](./LICENSE) for details.

---

<div align="center">
Built by <a href="https://github.com/khalaf-droid">Khalaf Hussein</a>
</div>
