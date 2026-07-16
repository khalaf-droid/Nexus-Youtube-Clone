// ╔══════════════════════════════════════════════════════════════╗
// ║                   CHANNEL ENDPOINTS                         ║
// ╚══════════════════════════════════════════════════════════════╝

/**
 * @swagger
 * /channels/{username}:
 *   get:
 *     summary: Get channel info
 *     description: Public channel profile by username.
 *     tags: [Channels]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         example: khalaf_dev
 *     responses:
 *       200:
 *         description: Channel fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/User'
 *       404:
 *         description: Channel not found
 */

/**
 * @swagger
 * /channels/{username}/videos:
 *   get:
 *     summary: Get channel videos
 *     description: Paginated list of channel videos. Owner sees unpublished videos too.
 *     tags: [Channels]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, views, likes]
 *           default: createdAt
 *       - in: query
 *         name: sortType
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Channel videos fetched
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         videos:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Video'
 *                         totalVideos:
 *                           type: integer
 *                         currentPage:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *       404:
 *         description: Channel not found
 */

/**
 * @swagger
 * /channels/{username}/share:
 *   get:
 *     summary: Get channel share link
 *     tags: [Channels]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Share link generated
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         shareLink:
 *                           type: string
 *                           example: http://localhost:5000/api/v1/channels/khalaf_dev
 *       404:
 *         description: Channel not found
 */

/**
 * @swagger
 * /channels/update:
 *   patch:
 *     summary: Update channel customization
 *     description: Update channel description, tags, social links, and cover image.
 *     tags: [Channels]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               channelDescription:
 *                 type: string
 *                 example: Tech tutorials and coding
 *               channelTags:
 *                 type: string
 *                 description: JSON stringified array or comma-separated
 *                 example: '["tech","coding"]'
 *               socialLinks:
 *                 type: string
 *                 description: JSON stringified object
 *                 example: '{"x":"https://x.com/khalaf","website":"https://khalaf.dev"}'
 *               coverImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Channel updated
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /channels/notification-settings:
 *   patch:
 *     summary: Update channel notification preferences
 *     tags: [Channels]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               emailNotification:
 *                 type: boolean
 *               subscriptionActivity:
 *                 type: boolean
 *               commentActivity:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Notification settings updated
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         emailNotification:
 *                           type: boolean
 *                         subscriptionActivity:
 *                           type: boolean
 *                         commentActivity:
 *                           type: boolean
 *       400:
 *         description: No settings provided
 */

/**
 * @swagger
 * /channels/analytics/overview:
 *   get:
 *     summary: Get channel analytics overview
 *     description: Aggregated analytics for the authenticated user's channel.
 *     tags: [Channel Analytics]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics fetched
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ChannelAnalytics'
 *       403:
 *         description: No permission to view analytics
 *       404:
 *         description: Channel not found
 */

/**
 * @swagger
 * /channels/analytics/details/{channelId}:
 *   get:
 *     summary: Get detailed channel analytics with date range
 *     tags: [Channel Analytics]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (defaults to 30 days ago)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (defaults to today)
 *     responses:
 *       200:
 *         description: Detailed analytics fetched
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         channelTotals:
 *                           type: object
 *                           properties:
 *                             totalViews:
 *                               type: integer
 *                             totalSubscribers:
 *                               type: integer
 *                             totalVideos:
 *                               type: integer
 *                             totalLikes:
 *                               type: integer
 *                             totalComments:
 *                               type: integer
 *                         periodTotals:
 *                           type: object
 *                         dailyStats:
 *                           type: array
 *                           items:
 *                             type: object
 *                         popularVideos:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Video'
 *                         dateRange:
 *                           type: object
 *                           properties:
 *                             startDate:
 *                               type: string
 *                               format: date-time
 *                             endDate:
 *                               type: string
 *                               format: date-time
 *       403:
 *         description: No permission
 *       404:
 *         description: Channel or analytics not found
 */
