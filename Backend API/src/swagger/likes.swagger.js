// ╔══════════════════════════════════════════════════════════════╗
// ║                     LIKE ENDPOINTS                          ║
// ╚══════════════════════════════════════════════════════════════╝

/**
 * @swagger
 * /likes/toggle/video/{videoId}:
 *   post:
 *     summary: Toggle like on a video
 *     description: Like or unlike a video. Updates the video's like count.
 *     tags: [Likes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Video liked/unliked successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Video ID is required
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /likes/toggle/comment/{commentId}:
 *   post:
 *     summary: Toggle like on a comment
 *     tags: [Likes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comment liked/unliked successfully
 *       400:
 *         description: Comment ID is required
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /likes/videos:
 *   get:
 *     summary: Get all videos liked by current user
 *     tags: [Likes]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Liked videos fetched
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
 *                         likedVideos:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               video:
 *                                 $ref: '#/components/schemas/Video'
 *                               likedAt:
 *                                 type: string
 *                                 format: date-time
 *                         totalLikedVideos:
 *                           type: integer
 */

/**
 * @swagger
 * /likes/videos/{videoId}:
 *   get:
 *     summary: Get all users who liked a video
 *     tags: [Likes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Video likes fetched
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
 *                         likes:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Like'
 *                         totalLikes:
 *                           type: integer
 */

/**
 * @swagger
 * /likes/comment/{commentId}:
 *   get:
 *     summary: Get all users who liked a comment
 *     tags: [Likes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comment likes fetched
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
 *                         comments:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Like'
 *                         totalComments:
 *                           type: integer
 */
