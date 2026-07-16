// ╔══════════════════════════════════════════════════════════════╗
// ║              AUTH & USER MANAGEMENT ENDPOINTS               ║
// ╚══════════════════════════════════════════════════════════════╝

// ── REGISTER ────────────────────────────────────────────────────
/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Register a new user
 *     description: |
 *       Create a new user account with optional avatar and cover image uploads.
 *       Images are uploaded to Cloudinary automatically.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - email
 *               - fullName
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: khalaf_dev
 *                 description: Unique username (will be lowercased)
 *               email:
 *                 type: string
 *                 format: email
 *                 example: khalaf@example.com
 *               fullName:
 *                 type: string
 *                 example: Khalaf Hussein
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 example: MySecureP@ss123
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Profile picture (optional)
 *               coverImage:
 *                 type: string
 *                 format: binary
 *                 description: Cover/banner image (optional)
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/User'
 *       400:
 *         description: Missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       409:
 *         description: User with email or username already exists
 */

// ── LOGIN ───────────────────────────────────────────────────────
/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Login user
 *     description: |
 *       Authenticate user with email/username and password.
 *       Returns JWT access & refresh tokens in both response body and HTTP-only cookies.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: khalaf@example.com
 *               username:
 *                 type: string
 *                 example: khalaf_dev
 *               password:
 *                 type: string
 *                 format: password
 *                 example: MySecureP@ss123
 *           examples:
 *             loginWithEmail:
 *               summary: Login with email
 *               value:
 *                 email: khalaf@example.com
 *                 password: MySecureP@ss123
 *             loginWithUsername:
 *               summary: Login with username
 *               value:
 *                 username: khalaf_dev
 *                 password: MySecureP@ss123
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         headers:
 *           Set-Cookie:
 *             description: Sets accessToken and refreshToken cookies
 *             schema:
 *               type: string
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
 *                         user:
 *                           $ref: '#/components/schemas/User'
 *                         accessToken:
 *                           type: string
 *                           example: eyJhbGciOiJIUzI1NiIs...
 *                         refreshToken:
 *                           type: string
 *                           example: eyJhbGciOiJIUzI1NiIs...
 *       400:
 *         description: Email/username or password missing
 *       401:
 *         description: Invalid credentials
 *       404:
 *         description: User not found
 */

// ── LOGOUT ──────────────────────────────────────────────────────
/**
 * @swagger
 * /users/logout:
 *   post:
 *     summary: Logout user
 *     description: Clears refresh token from database and removes JWT cookies.
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *       - CookieAuth: []
 *     responses:
 *       200:
 *         description: User logged out successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       example: {}
 *       401:
 *         description: Unauthorized - Invalid or expired token
 */

// ── REFRESH TOKEN ───────────────────────────────────────────────
/**
 * @swagger
 * /users/refresh-token:
 *   post:
 *     summary: Refresh access token
 *     description: |
 *       Generate new access and refresh tokens using a valid refresh token.
 *       The refresh token can be provided via cookie or request body.
 *     tags: [Auth]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh token (if not in cookie)
 *                 example: eyJhbGciOiJIUzI1NiIs...
 *     responses:
 *       200:
 *         description: Access token refreshed successfully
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
 *                         accessToken:
 *                           type: string
 *                         refreshToken:
 *                           type: string
 *       401:
 *         description: Invalid or expired refresh token
 */

// ── REQUEST PASSWORD RESET ──────────────────────────────────────
/**
 * @swagger
 * /users/request-reset-password:
 *   post:
 *     summary: Request password reset
 *     description: |
 *       Sends a password reset token (valid for 15 minutes).
 *       Always returns success to prevent user enumeration.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: khalaf@example.com
 *     responses:
 *       200:
 *         description: Reset email sent (if account exists)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Email is required
 */

// ── RESET PASSWORD ──────────────────────────────────────────────
/**
 * @swagger
 * /users/reset-password/{token}:
 *   post:
 *     summary: Reset password with token
 *     description: Resets the user password using a valid reset token from the password reset email.
 *     tags: [Auth]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Password reset JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newPassword
 *             properties:
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 example: NewSecureP@ss456
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Token or new password missing / Password too short
 *       401:
 *         description: Invalid or expired reset token
 */
