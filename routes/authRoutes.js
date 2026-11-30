const express = require("express");
const router = express.Router();
const { validateRequest } = require("../middleware/validateRequest");
const { registerSchema, loginSchema } = require("../validators/authValidators");
const authRateLimiter = require("../middleware/authRateLimiter");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ayush
 *               email:
 *                 type: string
 *                 example: ayush2026@gmail.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid request data or user already exists
 */


router.post("/register", authRateLimiter, validateRequest(registerSchema), registerUser);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login a user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: ayush2026@gmail.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Invalid email or password
 */

router.post("/login", authRateLimiter, validateRequest(loginSchema), loginUser);

module.exports = router;