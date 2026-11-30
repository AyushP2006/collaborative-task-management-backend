const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createTeam,
  getMyTeams,
  addMember,
  removeMember,
} = require("../controllers/teamControllers");

// Create team
/**
 * @swagger
 * /teams:
 *   post:
 *     summary: Create a new team
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Development Team
 *               description:
 *                 type: string
 *                 example: Team for backend development
 *     responses:
 *       201:
 *         description: Team created successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
router.post("/", protect, createTeam);

// Get my teams
/**
 * @swagger
 * /teams:
 *   get:
 *     summary: Get all teams of the authenticated user
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Teams retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/", protect, getMyTeams);

// Add member
/**
 * @swagger
 * /teams/{teamId}/members:
 *   post:
 *     summary: Add a member to a team using their email
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the team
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
 *                 example: rahul_test@example.com
 *                 description: Email of the user to add to the team
 *     responses:
 *       200:
 *         description: Member added successfully
 *       400:
 *         description: Invalid request or member already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Team or user not found
 */
router.post("/:teamId/members", protect, addMember);

// Remove member
/**
 * @swagger
 * /teams/{teamId}/members/{memberId}:
 *   delete:
 *     summary: Remove a member from a team
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the team
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the member to remove
 *     responses:
 *       200:
 *         description: Member removed successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Team or member not found
 */
router.delete("/:teamId/members/:memberId", protect, removeMember);

module.exports = router;