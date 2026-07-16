// ╔══════════════════════════════════════════════════════════════╗
// ║                  SUBSCRIPTION ENDPOINTS                      ║
// ╚══════════════════════════════════════════════════════════════╝

/**
 * @swagger
 * /subscriptions/toggle/{channelId}:
 *   post:
 *     summary: Toggle subscription (Subscribe / Unsubscribe)
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Toggled subscription successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Subscribed successfully / Unsubscribed successfully
 *       400:
 *         description: Cannot subscribe to your own channel or missing ID
 *       404:
 *         description: Channel not found
 */

/**
 * @swagger
 * /subscriptions/user/channels:
 *   get:
 *     summary: Get all subscribed channels of the current user
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Subscribed channels fetched successfully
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
 *                         subscriptions:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               channelInfo:
 *                                 $ref: '#/components/schemas/User'
 *                               subscribedAt:
 *                                 type: string
 *                                 format: date-time
 *                         totalSubscriptions:
 *                           type: integer
 */

/**
 * @swagger
 * /subscriptions/user/{subscriberId}/channels:
 *   get:
 *     summary: Get all subscribed channels of a specific user
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subscriberId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Subscribed channels fetched successfully
 */

/**
 * @swagger
 * /subscriptions/channel/subscribers:
 *   get:
 *     summary: Get all subscribers of the current user's channel
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Subscribers fetched successfully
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
 *                         subscribers:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               subscriberInfo:
 *                                 $ref: '#/components/schemas/UserSummary'
 *                               subscribedAt:
 *                                 type: string
 *                                 format: date-time
 *                         totalSubscribers:
 *                           type: integer
 */

/**
 * @swagger
 * /subscriptions/channel/{channelId}/subscribers:
 *   get:
 *     summary: Get all subscribers of a specific channel
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Subscribers fetched successfully
 */
