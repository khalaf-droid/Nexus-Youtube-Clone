<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f0f0f,50:1a1a1a,100:FF0000&height=220&section=header&text=NEXUS&fontSize=80&fontColor=FFFFFF&fontAlignY=35&desc=Full%20Stack%20Video%20Sharing%20Platform&descSize=18&descAlignY=55&animation=fadeIn" width="100%" />

[![Angular](https://img.shields.io/badge/Angular-20-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev)
[![Node.js](https://img.shields.io/badge/Node.js-22+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-2.10-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io)
[![Google OAuth](https://img.shields.io/badge/Google-OAuth_2.0-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://developers.google.com/identity)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/khalaf-droid/Youtube-Clone?style=for-the-badge&color=FF0000)](https://github.com/khalaf-droid/Youtube-Clone)

**A production-grade, full-stack video sharing platform built with Angular 20 and Node.js.**
**Featuring a complete Admin Dashboard, Creator Studio, real-time notifications, and enterprise-level security.**

[Getting Started](#getting-started) &#8226; [Architecture](#architecture) &#8226; [Features](#features) &#8226; [API Docs](#api-documentation) &#8226; [Deployment](#deployment)

</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
  - [System Architecture](#system-architecture)
  - [Frontend Architecture](#frontend-architecture)
  - [Request Lifecycle](#request-lifecycle)
- [Tech Stack](#tech-stack)
- [Product Preview](#product-preview)
- [UI / UX Design System](#ui--ux-design-system)
  - [Design Tokens](#design-tokens)
  - [Theme System](#theme-system)
  - [Typography](#typography)
  - [Color Palette](#color-palette)
- [Folder Structure](#folder-structure)
- [Features](#features)
  - [Authentication](#authentication)
  - [Video Management](#video-management)
  - [Channel System](#channel-system)
  - [Social Interactions](#social-interactions)
  - [Creator Studio](#creator-studio)
  - [Admin Dashboard](#admin-dashboard)
  - [Notifications](#notifications)
  - [Search](#search)
- [Frontend Deep Dive](#frontend-deep-dive)
  - [Standalone Components](#standalone-components)
  - [Signals and State Management](#signals-and-state-management)
  - [Routing and Lazy Loading](#routing-and-lazy-loading)
  - [Guards and Interceptors](#guards-and-interceptors)
  - [Shared Component Library](#shared-component-library)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Security](#security)
- [Performance](#performance)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Project Statistics](#project-statistics)
- [Engineering Decisions](#engineering-decisions)
- [Challenges and Solutions](#challenges-and-solutions)
- [Future Improvements](#future-improvements)
- [Credits](#credits)
- [License](#license)

---

## Project Overview

Nexus is a full-stack video sharing platform that replicates and extends the core functionality of YouTube. Built from the ground up with **Angular 20** on the frontend and **Node.js/Express 5** on the backend, it demonstrates production-grade architecture patterns, security practices, and modern UI engineering.

The platform is not a minimal prototype. It includes a fully functional **Creator Studio** for content management, a comprehensive **Admin Dashboard** with analytics, audit logging, and user moderation, an **email-based OTP verification** system, **Google OAuth** integration, and a **role-based access control** layer that governs every API endpoint and route.

### Vision

Build a platform that a real engineering team would be proud to ship -- one where every layer, from database indexing to component rendering, reflects deliberate architectural decisions rather than expedient shortcuts.

### Key Architectural Goals

| Goal                       | Implementation                                                                    |
| -------------------------- | --------------------------------------------------------------------------------- |
| **Separation of Concerns** | Layered backend (Routes, Controllers, Models), feature-based frontend modules     |
| **Type Safety**            | TypeScript across the entire frontend with strict mode enabled                    |
| **Scalability**            | Aggregation pipelines with pagination, lazy-loaded routes, standalone components  |
| **Security First**         | Helmet, rate limiting, bcrypt hashing, OTP hashing with SHA-256, httpOnly cookies |
| **Developer Experience**   | ESLint, Prettier, Husky pre-commit hooks, Commitlint, Swagger API docs            |

---

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph Client["Frontend - Angular 20"]
        UI["Standalone Components"]
        Guards["Route Guards"]
        Interceptors["HTTP Interceptors"]
        Services["Injectable Services"]
        State["Signal-Based State"]
    end

    subgraph Server["Backend - Express 5"]
        MW["Middleware Layer<br/>Helmet / CORS / Rate Limit"]
        Routes["Route Handlers"]
        Controllers["Business Logic"]
        Models["Mongoose Models"]
    end

    subgraph External["External Services"]
        Cloud["Cloudinary CDN"]
        Mail["SMTP Email"]
        Google["Google OAuth"]
    end

    subgraph DB["Data Layer"]
        Mongo[("MongoDB Atlas")]
    end

    UI --> Guards --> Interceptors --> Services
    Services -->|"REST API"| MW
    MW --> Routes --> Controllers --> Models --> Mongo
    Controllers --> Cloud
    Controllers --> Mail
    Controllers --> Google
```

### Frontend Architecture

```mermaid
graph TD
    subgraph AppRoot["App Root"]
        AppComp["AppComponent"]
    end

    subgraph Layouts["Layout Components"]
        Main["MainLayout"]
        Auth["AuthLayout"]
        Player["PlayerLayout"]
        Studio["StudioLayout"]
        Settings["SettingsLayout"]
        Admin["AdminLayout"]
    end

    subgraph Core["Core Module"]
        AuthSvc["AuthService"]
        AuthState["AuthStateService<br/>(Signal Store)"]
        HttpInt["Auth Interceptor"]
        LogInt["Logging Interceptor"]
        RetryInt["Retry Interceptor"]
        ReqIdInt["Request ID Interceptor"]
        AuthGuard["authGuard"]
        GuestGuard["guestGuard"]
        AdminGuard["adminGuard"]
        PermGuard["permissionGuard"]
    end

    subgraph Features["Feature Modules"]
        Home["Home"]
        Video["Video / Watch / Search"]
        Channel["Channel Profile"]
        Feed["Feed (History / Liked / Subs)"]
        Playlist["Playlists"]
        Notif["Notifications"]
        StudioF["Creator Studio"]
        AdminF["Admin Dashboard"]
        SettingsF["Settings"]
        AuthF["Auth (Login / Register / OTP)"]
    end

    AppComp --> Layouts
    Layouts --> Features
    Core --> Layouts
    AuthSvc --> AuthState
    HttpInt --> AuthSvc
```

### Request Lifecycle

```mermaid
sequenceDiagram
    participant U as User
    participant C as Angular Component
    participant I as HTTP Interceptors
    participant S as Backend Server
    participant M as MongoDB

    U->>C: User Action
    C->>I: HTTP Request
    I->>I: Attach Bearer Token
    I->>I: Add Request ID
    I->>S: Authenticated Request
    S->>S: Helmet + Rate Limit
    S->>S: JWT Verification
    S->>M: Database Query
    M-->>S: Query Result
    S-->>I: JSON Response
    I->>I: Log Response Time
    I-->>C: Typed Response
    C-->>U: Updated UI via Signals
```

---

## Tech Stack

| Layer                  | Technology                 | Purpose                                |
| ---------------------- | -------------------------- | -------------------------------------- |
| **Frontend Framework** | Angular 20                 | Component-based SPA with signals       |
| **Language**           | TypeScript 5.8             | Type-safe development                  |
| **Styling**            | Tailwind CSS 3.4           | Utility-first CSS framework            |
| **UI Components**      | Angular Material 20        | Dialog, Menu, Tooltip, SnackBar        |
| **State Management**   | Angular Signals            | Fine-grained reactive state            |
| **Charts**             | Chart.js 4                 | Analytics visualizations               |
| **Backend Runtime**    | Node.js 22+                | Server-side JavaScript                 |
| **Backend Framework**  | Express 5                  | HTTP routing and middleware            |
| **Database**           | MongoDB + Mongoose 8       | Document-oriented storage              |
| **Authentication**     | JWT + bcrypt               | Token-based auth with hashed passwords |
| **OAuth**              | Google Auth Library        | Social login integration               |
| **File Storage**       | Cloudinary                 | Video and image CDN                    |
| **Email**              | Nodemailer                 | OTP and transactional emails           |
| **API Docs**           | Swagger UI                 | Interactive REST documentation         |
| **Security**           | Helmet, express-rate-limit | HTTP hardening and DDoS protection     |
| **Logging**            | Morgan                     | HTTP request logging                   |
| **Linting**            | ESLint + Prettier          | Code quality enforcement               |
| **Git Hooks**          | Husky + Commitlint         | Conventional commit enforcement        |

---

## Product Preview

> Screenshots will be added after deployment. Each row below represents a fully implemented page.

| Page                 | Route                   | Description                                                          |
| -------------------- | ----------------------- | -------------------------------------------------------------------- |
| **Home**             | `/`                     | Video feed with category filters and trending                        |
| **Watch**            | `/watch/:videoId`       | Full video player with comments, likes, share, related videos        |
| **Search**           | `/search?q=`            | Full-text search with filters                                        |
| **Channel Profile**  | `/c/:username`          | Channel page with videos, playlists, subscriber count                |
| **Playlist Detail**  | `/playlist/:playlistId` | Ordered video list within a playlist                                 |
| **Watch History**    | `/feed/history`         | Chronological watch history                                          |
| **Liked Videos**     | `/feed/liked`           | Collection of liked videos                                           |
| **Subscriptions**    | `/feed/subscriptions`   | Videos from subscribed channels                                      |
| **Notifications**    | `/notifications`        | Activity feed with read/unread states                                |
| **Login**            | `/login`                | Email/password and Google OAuth                                      |
| **Register**         | `/register`             | Registration with avatar upload                                      |
| **OTP Verification** | `/verify-otp`           | 6-digit email verification with lockout                              |
| **Creator Studio**   | `/studio/*`             | Dashboard, content, upload, edit, analytics, playlists, subscribers  |
| **Settings**         | `/settings/*`           | Profile, security, channel customization                             |
| **Admin Dashboard**  | `/admin/*`              | Users, videos, comments, reports, analytics, audit, system, settings |
| **404 Not Found**    | `/**`                   | Custom not-found page                                                |

---

## UI / UX Design System

The Nexus frontend implements a custom design system inspired by **Material Design 3** and YouTube's visual language. Initial UI concepts were prototyped using **Google Stitch**, then translated into Angular standalone components with a token-based theming architecture.

### Design Tokens

All visual primitives are defined in a centralized `design-tokens.ts` file:

```typescript
// Color tokens (Dark Mode)
background: '#0F0F0F'    surface:    '#1A1A1A'
primary:    '#FFCC00'    accent:     '#3EA6FF'
error:      '#FF4C4C'    success:    '#2BA640'

// Typography Scale
displayLg:  { size: '1.5rem',   weight: '700' }
headlineLg: { size: '1.25rem',  weight: '600' }
body:       { size: '0.875rem', weight: '500' }
caption:    { size: '0.75rem',  weight: '400' }

// Spacing
xs: '0.25rem' | sm: '0.5rem' | md: '1rem' | lg: '1.5rem' | xl: '2rem'

// Border Radius
sm: '0.25rem' | md: '0.5rem' | lg: '0.75rem' | xl: '1rem' | full: '9999px'
```

### Theme System

```mermaid
stateDiagram-v2
    [*] --> System: Default
    System --> Dark: User selects Dark
    System --> Light: User selects Light
    Dark --> Light: Toggle
    Light --> Dark: Toggle
    Dark --> System: Reset
    Light --> System: Reset
```

The `ThemeService` uses Angular signals to reactively apply the active theme. It persists user preference to `localStorage` under `nexus-theme` and listens to the OS-level `prefers-color-scheme` media query for system mode.

### Color Palette

| Token            | Light Mode | Dark Mode | Usage              |
| ---------------- | ---------- | --------- | ------------------ |
| background       | `#F9F9F9`  | `#0F0F0F` | Page background    |
| surface          | `#FFFFFF`  | `#1A1A1A` | Cards, dialogs     |
| onSurface        | `#0F0F0F`  | `#FFFFFF` | Primary text       |
| onSurfaceVariant | `#606060`  | `#AAAAAA` | Secondary text     |
| primary          | `#FFCC00`  | `#FFCC00` | Brand / CTA        |
| accent           | `#3EA6FF`  | `#3EA6FF` | Links, interactive |
| divider          | `#E5E5E5`  | `#333333` | Borders            |

### Google Stitch Workflow

1. **Concept Phase** -- Stitch generated initial layout concepts for YouTube-like interfaces
2. **Component Extraction** -- Visual components mapped to Angular standalone components
3. **Token Translation** -- Colors, spacing, and typography codified into `design-tokens.ts`
4. **Angular Implementation** -- Each component rebuilt with Tailwind CSS utility classes
5. **Responsive Adaptation** -- Breakpoints tested across `sm` (640px) through `2xl` (1536px)

---

## Folder Structure

```
Youtube-Clone/
+-- Backend API/
|   +-- src/
|       +-- config/          # DB connection, Swagger, app config
|       +-- controllers/     # 17 controllers handling business logic
|       +-- middlewares/     # JWT auth, admin check, error handler, multer
|       +-- models/          # 11 Mongoose schemas
|       +-- routes/          # 9 route modules
|       +-- seed/            # Database seeding scripts
|       +-- utils/           # Cloudinary, email, OTP, error classes
|       +-- server.js        # Express entry point
|
+-- Frontend/
    +-- src/
        +-- app.component.ts     # Root with notification polling
        +-- app.config.ts        # Providers (interceptors, Material defaults)
        +-- app.routes.ts        # 35+ lazy-loaded route definitions
        +-- core/
        |   +-- api/             # Auth interceptor (token + refresh)
        |   +-- auth/            # AuthService, AuthState, guards
        |   +-- guards/          # Admin, permission, unsaved-changes
        |   +-- interceptors/    # Logging, request-id, retry
        |   +-- models/          # TypeScript interfaces
        |   +-- resolvers/       # Route data resolvers
        |   +-- services/        # 18 injectable services
        +-- features/
        |   +-- admin/           # 9 admin modules
        |   +-- auth/            # Login, register, OTP, password reset
        |   +-- channel/         # Profile, videos, playlists
        |   +-- feed/            # History, liked, subscriptions
        |   +-- home/            # Home page
        |   +-- notifications/   # Notification center
        |   +-- playlist/        # Playlist detail + add-to dialog
        |   +-- settings/        # Profile, security, channel
        |   +-- studio/          # Creator studio (7 pages)
        |   +-- video/           # Watch, search, share
        +-- layouts/             # 6 layout shells
        +-- shared/
        |   +-- components/      # 30 reusable UI components
        |   +-- directives/      # click-outside, infinite-scroll
        |   +-- pipes/           # compact-number, duration, relative-time
        +-- styles/              # Tailwind entry point
```

---

## Features

### Authentication

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as MongoDB
    participant E as Email SMTP

    U->>F: Submit Registration
    F->>B: POST /api/v1/users/register
    B->>DB: Create User (unverified)
    B->>B: Generate 6-digit OTP + SHA-256 hash
    B->>DB: Store hashed OTP + expiry
    B->>E: Send OTP email
    B-->>F: 201 Created
    F->>U: Redirect to /verify-otp

    U->>F: Enter OTP
    F->>B: POST /api/v1/users/verify-email
    B->>B: Hash input OTP, compare with DB
    B->>DB: Mark user verified
    B-->>F: 200 OK
    F->>U: Redirect to /login
```

<details>
<summary><strong>Authentication Methods</strong></summary>

| Method             | Flow                                                                            |
| ------------------ | ------------------------------------------------------------------------------- |
| **Email/Password** | Register with avatar upload, verify email via OTP, login with credentials       |
| **Google OAuth**   | One-click login via Google ID token, server verifies with `google-auth-library` |
| **Token Refresh**  | Expired access tokens automatically refreshed via httpOnly cookie refresh token |
| **Password Reset** | Request reset link via email, reset with time-limited token                     |

</details>

<details>
<summary><strong>Security Measures</strong></summary>

- Passwords hashed with **bcrypt** (10 salt rounds)
- OTP hashed with **SHA-256** before storage
- OTP lockout after failed attempts
- OTP resend rate-limited to 1 per minute
- Access tokens: short-lived (configurable)
- Refresh tokens: stored in httpOnly cookies
- Banned users rejected at middleware level

</details>

### Video Management

```mermaid
flowchart LR
    A[Select File] --> B[Multer Upload]
    B --> C[Cloudinary CDN]
    C --> D[Store URL + public_id]
    D --> E[MongoDB Video Doc]
    E --> F[Published / Draft]
```

- Upload videos with thumbnail via multipart form
- Auto-generated poster from Cloudinary
- Toggle publish/draft status
- Full-text search across title, description, and tags
- View count tracking per video visit
- Share links with copy-to-clipboard
- Aggregate pagination for efficient listing

### Channel System

- Every user is a channel with customizable description, tags, cover image, and social links
- Channel profile pages at `/c/:username`
- Separate video and playlist tabs
- Subscriber count with toggle subscribe/unsubscribe
- Channel analytics for creators (views, subs gained/lost, daily stats)

### Social Interactions

| Feature           | Implementation                                                                     |
| ----------------- | ---------------------------------------------------------------------------------- |
| **Likes**         | Toggle like on videos and comments. Compound indexes prevent duplicates.           |
| **Comments**      | Threaded replies via `parentComment` reference. Paginated with aggregate pipeline. |
| **Subscriptions** | Toggle subscribe with unique compound index. Notification triggered on new video.  |
| **Playlists**     | Create, update, delete. Add/remove videos. Public/private visibility toggle.       |
| **Watch History** | Stored in user document as ObjectId array. Clear individual or all entries.        |

### Creator Studio

A dedicated area for content creators, accessible at `/studio/*`:

| Page            | Purpose                                                              |
| --------------- | -------------------------------------------------------------------- |
| **Dashboard**   | Channel overview with key metrics                                    |
| **Content**     | Video management table with edit/delete/publish controls             |
| **Upload**      | Video upload form with thumbnail, title, description, category, tags |
| **Edit Video**  | Post-upload metadata editing                                         |
| **Playlists**   | Create and manage playlists                                          |
| **Subscribers** | View subscriber list                                                 |
| **Analytics**   | Detailed performance charts (views, likes, comments over time)       |

### Admin Dashboard

A complete administration panel at `/admin/*`, protected by `adminGuard`:

```mermaid
mindmap
  root((Admin Panel))
    Dashboard
      Platform Metrics
      User Growth Chart
      Video Upload Trend
    Users
      List All Users
      Suspend / Unsuspend
      Ban / Unban
      Promote to Admin
      Demote from Admin
      Force Verify
      Reset Password
      Delete User
    Videos
      List All Videos
      Force Private / Public
      Toggle Featured
      Delete Video
      View Stats
    Comments
      List All Comments
      Hide / Approve
      Delete Single
      Bulk Delete
    Reports
      View Queue
      Resolve Report
      Dismiss Report
    Analytics
      Platform Overview
      Growth Data
      Top Creators
      Most Viewed Videos
      Category Stats
    Audit Logs
      Immutable Action History
      Filter by Admin / Action / Date
    System Health
      Server Uptime
      Memory Usage
      Environment Info
    Settings
      Registration Toggle
      Email Verification Toggle
      Maintenance Mode
      Upload Limits
      Feature Flags
      Rate Limit Config
```

<details>
<summary><strong>Audit Log Actions</strong></summary>

Every admin action is recorded in the `AuditLog` collection with the admin's ID, IP address, user agent, and a metadata snapshot:

| Category     | Actions                                                              |
| ------------ | -------------------------------------------------------------------- |
| **User**     | suspend, ban, unban, delete, promote, demote, verify, reset_password |
| **Video**    | delete, force_private, force_public, feature, unfeature              |
| **Comment**  | delete, hide, approve, bulk_delete                                   |
| **Report**   | resolve, dismiss                                                     |
| **Settings** | update                                                               |
| **System**   | maintenance_toggle                                                   |

</details>

### Notifications

```mermaid
flowchart TD
    A[User Action] --> B{Action Type}
    B -->|Subscribe| C[SUBSCRIPTION Notification]
    B -->|Comment| D[COMMENT Notification]
    B -->|Reply| E[REPLY Notification]
    B -->|Upload| F[VIDEO Notification]
    B -->|Like| G[LIKE Notification]
    B -->|Admin| H[SYSTEM Notification]

    C & D & E & F & G & H --> I[(MongoDB)]
    I --> J[Polling Service]
    J --> K[Badge + Feed UI]
```

- Six notification types: `SUBSCRIPTION`, `COMMENT`, `REPLY`, `VIDEO`, `LIKE`, `SYSTEM`
- Frontend polls at intervals when authenticated
- Mark as read (individual or all)
- Delete individual notifications
- Badge count in header

### Search

- Full-text MongoDB index on `title`, `description`, and `tags`
- Client-side search redirect guard prevents empty queries
- Debounced input in search bar
- Results displayed in video card grid

---

## Frontend Deep Dive

### Standalone Components

Every component in Nexus is **standalone** (no NgModules). This is the recommended Angular 20 pattern:

```typescript
@Component({
  selector: "app-root",
  imports: [RouterOutlet, DrawerSidebarComponent],
  standalone: true,
  template: `
    <router-outlet />
    <app-drawer-sidebar />
  `,
})
export class AppComponent {}
```

### Signals and State Management

Nexus uses **Angular Signals** exclusively for state management -- no NgRx store, no BehaviorSubjects for state:

```mermaid
flowchart LR
    subgraph AuthStateService
        S["signal&lt;AuthState&gt;"]
        U["computed: user()"]
        T["computed: accessToken()"]
        A["computed: isAuthenticated()"]
        R["computed: role()"]
        P["computed: permissions()"]
    end

    S --> U & T & A & R & P
    Components -->|"read"| U & A & R
    AuthService -->|"update"| S
```

The `AuthStateService` holds a single `signal<AuthState>` and exposes computed selectors. Components read signals reactively; only `AuthService` mutates the state.

### Routing and Lazy Loading

All feature routes use **dynamic imports** for code splitting:

```typescript
{
  path: 'studio/analytics',
  loadComponent: () =>
    import('./features/studio/analytics/studio-analytics.component')
      .then(m => m.StudioAnalyticsComponent),
  title: 'Analytics',
}
```

The router is configured with:

- `withComponentInputBinding()` -- route params as component inputs
- `withViewTransitions()` -- smooth page transitions
- `withInMemoryScrolling()` -- scroll position restoration
- `withPreloading(PreloadAllModules)` -- preload after initial load

### Guards and Interceptors

```mermaid
flowchart TD
    subgraph Guards
        AG[authGuard<br/>Requires login]
        GG[guestGuard<br/>Redirects if logged in]
        ADG[adminGuard<br/>Requires isAdmin]
        PG[permissionGuard<br/>Role-based check]
        UCG[unsavedChangesGuard<br/>Prevents data loss]
        SRG[searchRedirectGuard<br/>Prevents empty search]
    end

    subgraph Interceptors
        AI[authInterceptor<br/>Attach token + auto refresh]
        RI[requestIdInterceptor<br/>Unique request tracking]
        LI[loggingInterceptor<br/>Response time logging]
        RTI[retryInterceptor<br/>Failed request retry]
    end

    Request --> AI --> RI --> LI --> RTI --> Server
```

**Interceptor Pipeline** (executed in order):

1. `authInterceptor` -- Attaches Bearer token, handles 401 with automatic token refresh
2. `requestIdInterceptor` -- Adds unique ID header for request tracing
3. `loggingInterceptor` -- Logs request URL and response time
4. `retryInterceptor` -- Retries failed requests with configurable strategy

### Shared Component Library

30 reusable components form the shared UI layer:

| Component            | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| `video-card`         | Video thumbnail with title, channel, views, timestamp |
| `video-player`       | HTML5 video player                                    |
| `video-table`        | Studio content management table                       |
| `video-meta`         | Video metadata display                                |
| `comment`            | Single comment with reply/like/edit                   |
| `comment-form`       | Comment input with submit                             |
| `comments-section`   | Paginated comment thread                              |
| `like-button`        | Animated like toggle                                  |
| `subscribe-button`   | Channel subscription toggle                           |
| `subscriber-row`     | Subscriber list item                                  |
| `app-header`         | Top navigation bar                                    |
| `drawer-sidebar`     | Mobile navigation drawer                              |
| `avatar`             | User avatar with fallback                             |
| `channel-header`     | Channel banner and info                               |
| `playlist-card`      | Playlist preview card                                 |
| `skeleton-loader`    | Content loading placeholder                           |
| `pagination`         | Page navigation controls                              |
| `empty-state`        | Empty content placeholder                             |
| `modal`              | Generic modal wrapper                                 |
| `confirm-dialog`     | Confirmation dialog                                   |
| `toast`              | Notification toast messages                           |
| `stat-card`          | Metric display card                                   |
| `chart`              | Chart.js wrapper                                      |
| `analytics-chart`    | Pre-configured analytics chart                        |
| `date-range-picker`  | Date range selection                                  |
| `file-upload`        | Drag-and-drop file upload                             |
| `tag-input`          | Tag input with autocomplete                           |
| `toggle-switch`      | Boolean toggle                                        |
| `notification-badge` | Unread count badge                                    |
| `notification-item`  | Single notification row                               |

**Custom Pipes:**

- `compactNumber` -- Formats `1500` as `1.5K`
- `duration` -- Formats seconds as `MM:SS`
- `relativeTime` -- Formats dates as "2 hours ago"

**Custom Directives:**

- `clickOutside` -- Detects clicks outside an element (for dropdowns)
- `infiniteScroll` -- Triggers load-more on scroll threshold

---

## API Documentation

The backend exposes a versioned REST API at `/api/v1/` with interactive Swagger documentation at `/api-docs`.

<details>
<summary><strong>Users API</strong></summary>

| Method | Endpoint                           | Auth   | Description                       |
| ------ | ---------------------------------- | ------ | --------------------------------- |
| POST   | `/users/register`                  | Public | Register with avatar/cover upload |
| POST   | `/users/verify-email`              | Public | Verify email with OTP             |
| POST   | `/users/resend-verification-email` | Public | Resend OTP (rate limited)         |
| POST   | `/users/login`                     | Public | Login with credentials            |
| POST   | `/users/google-login`              | Public | Login with Google ID token        |
| POST   | `/users/refresh-token`             | Public | Refresh access token              |
| POST   | `/users/request-reset-password`    | Public | Request password reset            |
| POST   | `/users/reset-password/:token`     | Public | Reset password with token         |
| POST   | `/users/logout`                    | JWT    | Logout and clear cookies          |
| GET    | `/users/current-user`              | JWT    | Get authenticated user profile    |
| PATCH  | `/users/change-password`           | JWT    | Change password                   |
| PATCH  | `/users/update-account`            | JWT    | Update profile details            |
| PATCH  | `/users/avatar`                    | JWT    | Upload new avatar                 |
| DELETE | `/users/avatar`                    | JWT    | Remove avatar                     |
| PATCH  | `/users/cover-image`               | JWT    | Upload cover image                |
| DELETE | `/users/cover-image`               | JWT    | Remove cover image                |
| GET    | `/users/c/:username`               | JWT    | Get channel profile               |
| GET    | `/users/history`                   | JWT    | Get watch history                 |
| DELETE | `/users/history/:videoId`          | JWT    | Remove video from history         |
| DELETE | `/users/history`                   | JWT    | Clear all history                 |

</details>

<details>
<summary><strong>Videos API</strong></summary>

| Method | Endpoint                          | Auth     | Description                                  |
| ------ | --------------------------------- | -------- | -------------------------------------------- |
| GET    | `/videos`                         | Optional | List videos with pagination and filters      |
| GET    | `/videos/:videoId`                | Optional | Get video details (tracks history if authed) |
| GET    | `/videos/:videoId/share`          | Public   | Get shareable video link                     |
| POST   | `/videos`                         | JWT      | Upload new video                             |
| PATCH  | `/videos/:videoId`                | JWT      | Update video metadata                        |
| DELETE | `/videos/:videoId`                | JWT      | Delete video                                 |
| PATCH  | `/videos/toggle-publish/:videoId` | JWT      | Toggle publish status                        |

</details>

<details>
<summary><strong>Channels API</strong></summary>

| Method | Endpoint                          | Auth     | Description               |
| ------ | --------------------------------- | -------- | ------------------------- |
| GET    | `/channels/:username`             | Optional | Get channel info          |
| GET    | `/channels/:username/videos`      | Optional | Get channel videos        |
| GET    | `/channels/:username/share`       | Public   | Get channel share link    |
| PATCH  | `/channels/update`                | JWT      | Update channel info       |
| PATCH  | `/channels/notification-settings` | JWT      | Update notification prefs |
| GET    | `/channels/analytics/overview`    | JWT      | Channel analytics summary |
| GET    | `/channels/analytics/details/:id` | JWT      | Detailed analytics        |

</details>

<details>
<summary><strong>Comments, Likes, Subscriptions, Playlists, Notifications</strong></summary>

**Comments:**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/comments/video/:videoId` | Public | Get video comments |
| GET | `/comments/:commentId/replies` | Public | Get comment replies |
| POST | `/comments/video/:videoId` | JWT | Add comment |
| PATCH | `/comments/:commentId` | JWT | Update comment |
| DELETE | `/comments/:commentId` | JWT | Delete comment |

**Likes:**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/likes/toggle/video/:videoId` | JWT | Toggle video like |
| POST | `/likes/toggle/comment/:commentId` | JWT | Toggle comment like |
| GET | `/likes/videos` | JWT | Get liked videos |
| GET | `/likes/videos/:videoId` | JWT | Get video like status |
| GET | `/likes/comment/:commentId` | JWT | Get comment like status |

**Subscriptions:**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/subscriptions/toggle/:channelId` | JWT | Toggle subscription |
| GET | `/subscriptions/user/channels` | JWT | Get subscribed channels |
| GET | `/subscriptions/videos` | JWT | Get subscription feed |
| GET | `/subscriptions/channel/subscribers` | JWT | Get channel subscribers |

**Playlists:**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/playlists` | JWT | Create playlist |
| GET | `/playlists/user` | JWT | Get user playlists |
| GET | `/playlists/:playlistId` | Public | Get playlist by ID |
| PATCH | `/playlists/:playlistId` | JWT | Update playlist |
| DELETE | `/playlists/:playlistId` | JWT | Delete playlist |
| POST | `/playlists/:id/add/:videoId` | JWT | Add video to playlist |
| PATCH | `/playlists/:id/remove/:videoId` | JWT | Remove video from playlist |

**Notifications:**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/notifications` | JWT | Get user notifications |
| PATCH | `/notifications/mark-all-read` | JWT | Mark all as read |
| PATCH | `/notifications/:id` | JWT | Mark one as read |
| DELETE | `/notifications/:id` | JWT | Delete notification |

</details>

<details>
<summary><strong>Admin API (39 endpoints)</strong></summary>

| Category  | Method | Endpoint                               | Description                     |
| --------- | ------ | -------------------------------------- | ------------------------------- |
| Reports   | POST   | `/admin/reports/submit`                | Submit report (any authed user) |
| Users     | GET    | `/admin/users`                         | List all users                  |
| Users     | GET    | `/admin/users/:userId`                 | Get user details                |
| Users     | DELETE | `/admin/users/:userId`                 | Delete user                     |
| Users     | PATCH  | `/admin/users/:userId/suspend`         | Suspend user                    |
| Users     | PATCH  | `/admin/users/:userId/unsuspend`       | Unsuspend user                  |
| Users     | PATCH  | `/admin/users/:userId/ban`             | Ban user                        |
| Users     | PATCH  | `/admin/users/:userId/unban`           | Unban user                      |
| Users     | PATCH  | `/admin/users/:userId/promote`         | Promote to admin                |
| Users     | PATCH  | `/admin/users/:userId/demote`          | Demote from admin               |
| Users     | PATCH  | `/admin/users/:userId/verify`          | Force verify                    |
| Users     | POST   | `/admin/users/:userId/reset-password`  | Reset user password             |
| Videos    | GET    | `/admin/videos`                        | List all videos                 |
| Videos    | DELETE | `/admin/videos/:videoId`               | Delete video                    |
| Videos    | PATCH  | `/admin/videos/:videoId/force-private` | Force private                   |
| Videos    | PATCH  | `/admin/videos/:videoId/force-public`  | Force public                    |
| Videos    | PATCH  | `/admin/videos/:videoId/feature`       | Toggle featured                 |
| Videos    | GET    | `/admin/videos/:videoId/stats`         | Get video stats                 |
| Comments  | GET    | `/admin/comments`                      | List all comments               |
| Comments  | DELETE | `/admin/comments/:commentId`           | Delete comment                  |
| Comments  | PATCH  | `/admin/comments/:commentId/hide`      | Hide comment                    |
| Comments  | PATCH  | `/admin/comments/:commentId/approve`   | Approve comment                 |
| Comments  | DELETE | `/admin/comments/bulk-delete`          | Bulk delete                     |
| Reports   | GET    | `/admin/reports`                       | List all reports                |
| Reports   | GET    | `/admin/reports/:reportId`             | Get report details              |
| Reports   | PATCH  | `/admin/reports/:reportId/resolve`     | Resolve report                  |
| Reports   | PATCH  | `/admin/reports/:reportId/dismiss`     | Dismiss report                  |
| Analytics | GET    | `/admin/analytics/overview`            | Platform overview               |
| Analytics | GET    | `/admin/analytics/growth`              | Growth data                     |
| Analytics | GET    | `/admin/analytics/top-creators`        | Top creators                    |
| Analytics | GET    | `/admin/analytics/most-viewed`         | Most viewed                     |
| Analytics | GET    | `/admin/analytics/categories`          | Category stats                  |
| Settings  | GET    | `/admin/settings`                      | Get platform settings           |
| Settings  | PATCH  | `/admin/settings`                      | Update settings                 |
| Audit     | GET    | `/admin/audit-logs`                    | Get audit logs                  |
| System    | GET    | `/admin/system/health`                 | System health check             |

All admin routes require both `verifyJWT` and `verifyAdmin` middleware.

</details>

---

## Database Schema

```mermaid
erDiagram
    USER ||--o{ VIDEO : owns
    USER ||--o{ COMMENT : writes
    USER ||--o{ LIKE : gives
    USER ||--o{ PLAYLIST : creates
    USER ||--o{ SUBSCRIPTION : subscribes
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ REPORT : submits
    USER ||--o{ AUDIT_LOG : performs
    USER ||--|| CHANNEL_ANALYTICS : has

    VIDEO ||--o{ COMMENT : has
    VIDEO ||--o{ LIKE : receives
    VIDEO }o--o{ PLAYLIST : "included in"

    COMMENT ||--o{ COMMENT : "replies to"
    COMMENT ||--o{ LIKE : receives

    PLATFORM_SETTINGS ||--|| PLATFORM_SETTINGS : singleton

    USER {
        ObjectId _id
        string username UK
        string email UK
        string fullName
        object avatar
        object coverImage
        string password
        string refreshToken
        boolean isVerified
        boolean isEmailVerified
        string emailVerificationOTP
        boolean isAdmin
        boolean isSuspended
        boolean isBanned
        array watchHistory
        object socialLinks
        object notificationSettings
    }

    VIDEO {
        ObjectId _id
        object videoFile
        object thumbnail
        string title
        string description
        number duration
        number views
        number likes
        boolean isPublished
        ObjectId owner FK
        string category
        array tags
    }

    COMMENT {
        ObjectId _id
        string content
        ObjectId video FK
        ObjectId owner FK
        ObjectId parentComment FK
        boolean isHidden
    }

    LIKE {
        ObjectId _id
        ObjectId video FK
        ObjectId comment FK
        ObjectId likedBy FK
    }

    SUBSCRIPTION {
        ObjectId _id
        ObjectId subscriber FK
        ObjectId channel FK
    }

    NOTIFICATION {
        ObjectId _id
        ObjectId recipient FK
        ObjectId sender FK
        string type
        string content
        ObjectId referenceId
        boolean read
    }

    PLAYLIST {
        ObjectId _id
        string name
        string description
        array videos
        ObjectId owner FK
        boolean isPublic
    }

    REPORT {
        ObjectId _id
        string type
        ObjectId video FK
        ObjectId comment FK
        ObjectId channel FK
        ObjectId reportedBy FK
        string reason
        string status
        ObjectId resolvedBy FK
    }

    AUDIT_LOG {
        ObjectId _id
        ObjectId admin FK
        string action
        ObjectId targetId
        string targetType
        string description
        object metadata
        string ipAddress
    }

    CHANNEL_ANALYTICS {
        ObjectId _id
        ObjectId channel FK
        number totalViews
        number totalSubscribers
        number totalVideos
        array dailyStats
    }

    PLATFORM_SETTINGS {
        string _id
        boolean allowRegistration
        boolean maintenanceMode
        number maxVideoSizeMb
        boolean commentsEnabled
        string platformName
    }
```

---

## Security

While the backend handles data validation and authorization, the frontend implements several security best practices to protect the user:

- **Route Guards**:
  - `authGuard`: Prevents unauthenticated access to protected routes (Studio, Feed, Settings).
  - `guestGuard`: Prevents authenticated users from accessing Login/Register pages.
  - `adminGuard`: Restricts Admin Dashboard access to users with `isAdmin = true`.
  - `permissionGuard`: Role-based access control for specific features.
- **Interceptor Security**:
  - `authInterceptor`: Automatically attaches the JWT Bearer token to API requests.
  - Handles 401 Unauthorized responses by seamlessly requesting a new token via the `/refresh-token` endpoint before retrying the failed request.
- **XSS Protection**: Angular's built-in DomSanitizer protects against Cross-Site Scripting by automatically escaping values in templates.
- **CSRF Considerations**: The application relies on stateless JWTs stored in memory (via Signals) and `localStorage`, with refresh tokens handled securely by the backend via `httpOnly` cookies.

---

## Performance

The Angular application is heavily optimized for speed and responsiveness:

- **Standalone Components & Lazy Loading**: The entire application uses Angular 20 Standalone Components. Every major feature module (Studio, Admin, Watch, Search) is lazy-loaded, reducing the initial bundle size significantly.
- **Angular Signals**: Replaced RxJS BehaviorSubjects with Signals (`signal`, `computed`, `effect`) for fine-grained, glitch-free reactivity. This reduces unnecessary change detection cycles.
- **Optimized Asset Loading**:
  - SVGs and icons are lazy-loaded.
  - Cloudinary is used for serving optimized, auto-formatted WebP thumbnails and avatars.
- **Infinite Scrolling**: The `infiniteScroll` directive is used on the Home feed, Channel videos, and Search results to load data only when the user scrolls near the bottom of the page.
- **Debounce Strategies**: Search inputs and rapid UI toggles (like the Subscribe or Like buttons) are debounced to prevent API spamming.

---

## Getting Started

### Prerequisites

- Node.js (v22.0.0 or higher)
- npm (v10+)
- Angular CLI (`npm i -g @angular/cli@20`)

### Installation

1.  **Clone the repository**

    ```bash
    git clone https://github.com/khalaf-droid/Youtube-Clone.git
    cd Youtube-Clone/Frontend
    ```

2.  **Install dependencies**

    ```bash
    npm install
    ```

3.  **Configure Environment**
    Create a `src/environments/environment.ts` file based on the provided configuration.

4.  **Run the Development Server**
    ```bash
    npm start
    ```
    The app will be available at `http://localhost:4200/`.

---

## Environment Variables

The frontend requires the following environment configuration to connect to the API.

`src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiBaseUrl: "http://localhost:8000/api/v1", // Replace with your backend URL
  googleClientId: "YOUR_GOOGLE_OAUTH_CLIENT_ID",
  appVersion: "1.0.0",
};
```

---

## Deployment

The application is configured to be built and deployed to any static hosting service (Vercel, Netlify, Firebase Hosting, AWS S3).

1.  **Production Build**:

    ```bash
    npm run build
    ```

    This command compiles the application into the `dist/nexus/browser/` directory using Angular's esbuild-based builder.

2.  **Server Routing**:
    Since this is a Single Page Application (SPA), ensure your hosting provider redirects all 404 requests to `index.html`.

---

## Project Statistics

| Metric                    | Count | Details                                             |
| ------------------------- | ----- | --------------------------------------------------- |
| **Standalone Components** | 85+   | Highly modular, reusable UI elements                |
| **Injectable Services**   | 18    | Handling API calls, State, Theme, and Notifications |
| **Route Definitions**     | 35+   | Covering Public, Auth, Studio, and Admin flows      |
| **Custom Guards**         | 6     | Ensuring secure access and UX flows                 |
| **Interceptors**          | 4     | Auth, Logging, Retry, Request Tracing               |

---

## Engineering Decisions

- **Angular Signals over RxJS**: We adopted Signals for synchronous UI state (like `ThemeService` and `AuthStateService`) because they provide better performance and a simpler developer mental model compared to complex RxJS chains, while reserving RxJS strictly for asynchronous HTTP streams.
- **Tailwind CSS + Angular Material**: We used Tailwind for layout, spacing, and responsive design, but leveraged Angular Material for complex interactive components (Dialogs, Menus, Snackbars) to avoid reinventing accessibility (a11y) and keyboard navigation.
- **Interceptor-driven Auth**: Token attachment, error handling, and silent token refreshing are centralized in the `auth.interceptor.ts`. This keeps the API services completely clean and focused solely on data fetching.

---

## Challenges and Solutions

| Challenge                   | Solution                                                                                                                                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Silent Token Refreshing** | Implemented a queuing mechanism inside the `authInterceptor`. If a 401 occurs, requests are paused, the refresh API is called, and upon success, the queued requests are retried with the new token. |
| **Dark Mode Hydration**     | Flash of incorrect theme on initial load was solved by checking `localStorage` and `prefers-color-scheme` during Angular's `APP_INITIALIZER` phase.                                                  |
| **Video Player State**      | Handled complex video lifecycle events (play, pause, buffer, end) by wrapping the native HTML5 `<video>` element in a custom Angular component that exposes clean Output events.                     |

---

## Future Improvements

- **Server-Side Rendering (SSR)**: Implement Angular Universal (Angular SSR) to improve SEO for public video pages and channel profiles.
- **WebSockets**: Transition the notification polling service to a real-time WebSocket connection for instant updates.
- **Video Processing UI**: Add a progress bar component for the video upload process using HTTP progress events.
- **Localization (i18n)**: Add multi-language support using Angular's native i18n capabilities.

---

## Technologies

| Technology            | Purpose                                           |
| --------------------- | ------------------------------------------------- |
| **Angular 20**        | Core frontend framework                           |
| **TypeScript 5.8**    | Static typing and modern ECMAScript features      |
| **Tailwind CSS 3.4**  | Utility-first styling and responsive layouts      |
| **Angular Material**  | Accessible overlays (Dialogs, Menus, Tooltips)    |
| **Chart.js**          | Data visualization for Admin and Studio analytics |
| **ESLint / Prettier** | Code linting and formatting enforcement           |

---

## Credits

- **Google Stitch**: Used extensively during the ideation phase to prototype the UI layout, define color tokens, and structure the micro-interactions before translating them into Angular components.
- Inspired by the incredible engineering behind the actual YouTube web client.

---

## License

This project is licensed under the [MIT License](LICENSE).

<div align="center">
  <sub>Built with modern engineering practices.</sub>
</div>
