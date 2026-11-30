const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const { getTeamActivities } = require("../controllers/activityController");

/**
 * @swagger
 * /activities/team/{teamId}:
 *   get:
 *     summary: Get activities for a team
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the team
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of activities per page
 *     responses:
 *       200:
 *         description: Team activities retrieved successfully
 *       400:
 *         description: Invalid team ID
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       404:
 *         description: Team not found
 */

router.get(
    "/team/:teamId",
    protect,
    validateObjectId("teamId"),
    getTeamActivities
);

module.exports = router;