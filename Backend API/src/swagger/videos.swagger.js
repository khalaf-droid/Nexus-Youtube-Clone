// ╔══════════════════════════════════════════════════════════════╗
// ║                    VIDEO ENDPOINTS                          ║
// ╚══════════════════════════════════════════════════════════════╝

/**
 * @swagger
 * /videos:
 *   get:
 *     summary: Get all videos (with filtering, sorting, pagination)
 *     tags: [Videos]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         description: Search term (matches title, description, tags)
 *         example: tutorial
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, views, likes, duration]
 *           default: createdAt
 *       - in: query
 *         name: sortType
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter by owner user ID
 *     responses:
 *       200:
 *         description: Videos fetched successfully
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
 *                         totalResults:
 *                           type: integer
 *                         currentPage:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *   post:
 *     summary: Publish a new video
 *     description: Upload video file and thumbnail to Cloudinary and create video record.
 *     tags: [Videos]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, description, category, videoFile, thumbnail]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Building a REST API
 *               description:
 *                 type: string
 *                 example: Learn to build production APIs
 *               category:
 *                 type: string
 *                 example: Education
 *               tags:
 *                 type: string
 *                 description: JSON stringified array of tags
 *                 example: '["nodejs","api","tutorial"]'
 *               videoFile:
 *                 type: string
 *                 format: binary
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Video published successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Video'
 *       400:
 *         description: Missing required fields or files
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /videos/{videoId}:
 *   get:
 *     summary: Get video by ID (increments view count)
 *     description: Fetches video details, increments view count, and adds to watch history if authenticated.
 *     tags: [Videos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *         example: 665b2c3d4e5f6a7b8c9d0e1f
 *     responses:
 *       200:
 *         description: Video fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Video'
 *       404:
 *         description: Video not found
 *   patch:
 *     summary: Update video details
 *     description: Update title, description, category, tags, publish status, or thumbnail.
 *     tags: [Videos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               tags:
 *                 type: string
 *                 description: JSON stringified array
 *               isPublished:
 *                 type: boolean
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Video updated successfully
 *       400:
 *         description: Video not found or no permission
 *   delete:
 *     summary: Delete a video
 *     description: Deletes video and its files from Cloudinary. Only the owner can delete.
 *     tags: [Videos]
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
 *         description: Video deleted successfully
 *       404:
 *         description: Video not found or no permission
 */

/**
 * @swagger
 * /videos/toggle-publish/{videoId}:
 *   patch:
 *     summary: Toggle video publish status
 *     tags: [Videos]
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
 *         description: Video published/unpublished successfully
 *       404:
 *         description: Video not found or no permission
 */

/**
 * @swagger
 * /videos/{videoId}/share:
 *   get:
 *     summary: Get sharing links for a video
 *     description: Generate platform-specific share links (Facebook, Twitter, WhatsApp, LinkedIn, Telegram, Reddit).
 *     tags: [Videos]
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: platform
 *         schema:
 *           type: string
 *           enum: [general, facebook, twitter, whatsapp, linkedin, telegram, reddit]
 *           default: general
 *     responses:
 *       200:
 *         description: Share links generated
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
 *                         videoId:
 *                           type: string
 *                         videoTitle:
 *                           type: string
 *                         thumbnail:
 *                           $ref: '#/components/schemas/CloudinaryFile'
 *                         shareLinks:
 *                           type: object
 *                           properties:
 *                             direct:
 *                               type: string
 *                             clipboard:
 *                               type: string
 *                             facebook:
 *                               type: string
 *                             twitter:
 *                               type: string
 *                             whatsapp:
 *                               type: string
 *                             linkedin:
 *                               type: string
 *                             telegram:
 *                               type: string
 *                             reddit:
 *                               type: string
 *       404:
 *         description: Video not found
 */
