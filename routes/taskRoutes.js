const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const { validateRequest, validateQuery } = require("../middleware/validateRequest");
const {
    createTaskSchema,
    updateTaskSchema,
    taskQuerySchema,
} = require("../validators/taskValidators");

const {
  createTask,
  getTeamTasks,
  getSingleTask,
  updateTask,
  deleteTask,
  getTaskStats,
} = require("../controllers/taskControllers");


// Create task
/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Complete backend project
 *               description:
 *                 type: string
 *                 example: Finish Swagger documentation
 *               priority:
 *                 type: string
 *                 example: high
 *               status:
 *                 type: string
 *                 example: pending
 *               assignedTo:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-10T10:00:00.000Z"
 *               team:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *     responses:
 *       201:
 *         description: Task created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Team or assigned user not found
 */
router.post("/", protect, validateRequest(createTaskSchema), createTask);


// Get tasks for a team
/**
 * @swagger
 * /tasks/team/{teamId}:
 *   get:
 *     summary: Get all tasks belonging to a team
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the team
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filter tasks by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *         description: Filter tasks by priority
 *       - in: query
 *         name: assignedTo
 *         schema:
 *           type: string
 *         description: Filter tasks by assigned user
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of tasks per page
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *       400:
 *         description: Invalid team ID or query parameters
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Team not found
 */
router.get(
    "/team/:teamId",
    protect,
    validateObjectId("teamId"),
    validateQuery(taskQuerySchema),
    getTeamTasks
);

// Get tasks for a team (validate teamId)
router.get(
    "/team/:teamId",
    protect,
    validateObjectId("teamId"),
    validateQuery(taskQuerySchema),
    getTeamTasks
);

// Get team task statistics
/**
 * @swagger
 * /tasks/team/{teamId}/stats:
 *   get:
 *     summary: Get task statistics for a team
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the team
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filter statistics by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *         description: Filter statistics by priority
 *       - in: query
 *         name: assignedTo
 *         schema:
 *           type: string
 *         description: Filter statistics by assigned user
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of tasks per page
 *     responses:
 *       200:
 *         description: Task statistics retrieved successfully
 *       400:
 *         description: Invalid team ID or query parameters
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Team not found
 */
router.get(
    "/team/:teamId/stats",
    protect,
    validateObjectId("teamId"),
    validateQuery(taskQuerySchema),
    getTaskStats
);

// Get single task
/**
 * @swagger
 * /tasks/{taskId}:
 *   get:
 *     summary: Get a single task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the task
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *       400:
 *         description: Invalid task ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Task not found
 */
router.get("/:taskId", protect, validateObjectId("taskId"), getSingleTask);


// Update task
/**
 * @swagger
 * /tasks/{taskId}:
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the task to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Updated task title
 *               description:
 *                 type: string
 *                 example: Updated task description
 *               status:
 *                 type: string
 *                 example: in-progress
 *               priority:
 *                 type: string
 *                 example: high
 *               assignedTo:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-10T10:00:00.000Z"
 *     responses:
 *       200:
 *         description: Task updated successfully
 *       400:
 *         description: Validation error or invalid task ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Task not found
 */
router.put(
    "/:taskId",
    protect,
    validateObjectId("taskId"),
    validateRequest(updateTaskSchema),
    updateTask
);

// Delete task
/**
 * @swagger
 * /tasks/{taskId}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the task to delete
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *       400:
 *         description: Invalid task ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Task not found
 */
router.delete("/:taskId", protect, validateObjectId("taskId"), deleteTask);

module.exports = router;