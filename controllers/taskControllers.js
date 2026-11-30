const mongoose = require("mongoose");
const Task = require("../models/Task");
const Team = require("../models/Team");
const Activity = require("../models/Activity");
const asyncHandler = require("../utils/asyncHandler");


// ==========================================
// CREATE TASK
// ==========================================
const createTask = asyncHandler(async (req, res) => {
    const {
        title,
        description,
        teamId,
        assignedTo,
        status,
        priority,
        dueDate,
    } = req.body;

    // Validate title
    if (!title || typeof title !== "string" || title.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "Task title is required",
        });
    }

    // Validate priority
    if (priority && !["low", "medium", "high"].includes(priority)) {
        return res.status(400).json({
            success: false,
            message: "Invalid priority value",
        });
    }

    // Validate status
    if (status && !["pending", "in-progress", "completed"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid status value",
        });
    }

    // Validate due date
    if (dueDate && isNaN(Date.parse(dueDate))) {
        return res.status(400).json({
            success: false,
            message: "Invalid due date",
        });
    }

    // Validate teamId
    if (!teamId || !mongoose.Types.ObjectId.isValid(teamId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid team ID",
        });
    }

    // Validate assignedTo
    if (assignedTo && !mongoose.Types.ObjectId.isValid(assignedTo)) {
        return res.status(400).json({
            success: false,
            message: "Invalid assigned user ID",
        });
    }

    // Find team
    const team = await Team.findById(teamId);

    if (!team) {
        return res.status(404).json({
            success: false,
            message: "Team not found",
        });
    }

    // Check whether user is a team member
    const isMember = team.members.some(
        (member) => member.toString() === req.user.id
    );

    if (!isMember) {
        return res.status(403).json({
            success: false,
            message: "You are not a member of this team",
        });
    }

    // Check assigned user belongs to the team
    if (assignedTo) {
        const isAssignedMember = team.members.some(
            (member) => member.toString() === assignedTo
        );

        if (!isAssignedMember) {
            return res.status(400).json({
                success: false,
                message: "Assigned user must be a team member",
            });
        }
    }

    // Create task
    const task = await Task.create({
        title: title.trim(),
        description,
        team: teamId,
        createdBy: req.user.id,
        assignedTo: assignedTo || null,
        status: status || "pending",
        priority: priority || "medium",
        dueDate: dueDate || null,
    });

    // Record task creation activity
    await Activity.create({
        team: teamId,
        user: req.user.id,
        task: task._id,
        action: "task_created",
        details: `Created task: ${task.title}`,
    });

    // Populate task details
    const populatedTask = await Task.findById(task._id)
        .populate("createdBy", "name email")
        .populate("assignedTo", "name email")
        .populate("team", "name");

    return res.status(201).json({
        success: true,
        message: "Task created successfully",
        task: populatedTask,
    });
});


// ==========================================
// GET TEAM TASKS (FILTERING + PAGINATION + SEARCH)
// ==========================================
const getTeamTasks = asyncHandler(async (req, res) => {
    try {
        const { teamId } = req.params;

        const {
            status,
    priority,
    assignedTo,
    search,
    overdue,
    dueAfter,
    dueBefore,
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    order = "desc",
        } = req.query;

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(limitNumber) ||
            pageNumber < 1 ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values",
            });
        }

        // Validate status filter
        if (status && !["pending", "in-progress", "completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status filter",
            });
        }

        // Validate priority filter
        if (priority && !["low", "medium", "high"].includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid priority filter",
            });
        }

        // Validate assignedTo filter
        if (assignedTo && !mongoose.Types.ObjectId.isValid(assignedTo)) {
            return res.status(400).json({
                success: false,
                message: "Invalid assigned user ID",
            });
        }

        // Find team
        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        // Check team membership
        const isMember = team.members.some(
            (member) => member.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this team",
            });
        }

        // Build query
        const query = {team: new mongoose.Types.ObjectId(teamId),
  };

        if (status) query.status = status;
        if (priority) query.priority = priority;
        if (assignedTo) query.assignedTo = assignedTo;

        if (overdue === "true") {
    query.dueDate = { $lt: new Date() };
    query.status = { $ne: "completed" };
    }

    if (dueAfter || dueBefore) {
    query.dueDate = {};

    if (dueAfter) {
        query.dueDate.$gte = new Date(dueAfter);
    }

     if (dueBefore) {
    const endDate = new Date(dueBefore);
    endDate.setUTCHours(23, 59, 59, 999);

    query.dueDate.$lte = endDate;
}
}

        // Search tasks by title or description
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
            ];
        }

        // Pagination
        const skip = (pageNumber - 1) * limitNumber;
        
    
        const totalTasks = await Task.countDocuments(query);
        
        

      

        // Dynamic sorting
        const sortOrder = order === "asc" ? 1 : -1;
        let sortOptions = { [sortBy]: sortOrder };


        if (sortBy === "priority") {
    const priorityMap = {
        low: 1,
        medium: 2,
        high: 3,
    };

    sortOptions = {
        priority: sortOrder,
    };
}
       let tasks;


     if (sortBy === "priority") {
    tasks = await Task.aggregate([
        { $match: query },
        {
            $addFields: {
                priorityRank: {
                    $switch: {
                        branches: [
                            { case: { $eq: ["$priority", "low"] }, then: 1 },
                            { case: { $eq: ["$priority", "medium"] }, then: 2 },
                            { case: { $eq: ["$priority", "high"] }, then: 3 },
                        ],
                        default: 0,
                    },
                },
            },
        },
        {
            $sort: {
                priorityRank: sortOrder,
                createdAt: -1,
            },
        },

        // Populate createdBy
        {
            $lookup: {
                from: "users",
                localField: "createdBy",
                foreignField: "_id",
                as: "createdBy",
            },
        },
        { $unwind: "$createdBy" },

        // Populate assignedTo
        {
            $lookup: {
                from: "users",
                localField: "assignedTo",
                foreignField: "_id",
                as: "assignedTo",
            },
        },
        {
            $unwind: {
                path: "$assignedTo",
                preserveNullAndEmptyArrays: true,
            },
        },

        // Populate team
        {
            $lookup: {
                from: "teams",
                localField: "team",
                foreignField: "_id",
                as: "team",
            },
        },
        { $unwind: "$team" },

        { $skip: skip },
        { $limit: limitNumber },

        // Project required fields
        {
            $project: {
                title: 1,
                description: 1,
                team: { _id: "$team._id", name: "$team.name" },
                createdBy: {
                    _id: "$createdBy._id",
                    name: "$createdBy.name",
                    email: "$createdBy.email",
                },
                assignedTo: {
                    $cond: [
                        { $ifNull: ["$assignedTo._id", false] },
                        {
                            _id: "$assignedTo._id",
                            name: "$assignedTo.name",
                            email: "$assignedTo.email",
                        },
                        null,
                    ],
                },
                status: 1,
                priority: 1,
                dueDate: 1,
                createdAt: 1,
                updatedAt: 1,

                // Calculate overdue status
                isOverdue: {
                    $and: [
                        { $ne: ["$dueDate", null] },
                        { $lt: ["$dueDate", new Date()] },
                        { $ne: ["$status", "completed"] },
                    ],
                },
            },
        },
    ]);
} else {
    tasks = await Task.find(query)
        .populate("createdBy", "name email")
        .populate("assignedTo", "name email")
        .populate("team", "name")
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNumber);

 

    // Calculate overdue status for normal queries
    tasks = tasks.map((task) => {
        const taskObject = task.toObject();

        taskObject.isOverdue = Boolean(
            taskObject.dueDate &&
            new Date(taskObject.dueDate) < new Date() &&
            taskObject.status !== "completed"
        );

        return taskObject;
    });
}
     
        return res.status(200).json({
            success: true,
            page: pageNumber,
            limit: limitNumber,
            totalTasks,
            totalPages: Math.ceil(totalTasks / limitNumber),
            tasks,
        });

    } catch (error) {
        console.error("Get Team Tasks Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
});
 




// ==========================================
// GET SINGLE TASK
// ==========================================
const getSingleTask = asyncHandler(async (req, res) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId)
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email")
            .populate("team", "name members owner");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        // Check team membership
        const isMember = task.team.members.some(
            (member) => member.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this team",
            });
        }

        return res.status(200).json({
            success: true,
            task,
        });

    } catch (error) {
        console.error("Get Single Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
});


// ==========================================
// UPDATE TASK (ROLE-BASED ACCESS CONTROL)
// ==========================================
const updateTask = asyncHandler(async (req, res) => {
    try {
        const { taskId } = req.params;

        const {
            title,
            description,
            assignedTo,
            status,
            priority,
            dueDate,
        } = req.body;

        // Validate priority
        if (priority && !["low", "medium", "high"].includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid priority value",
            });
        }

        // Validate status
        if (status && !["pending", "in-progress", "completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status value",
            });
        }

        // Validate due date
        if (dueDate && isNaN(Date.parse(dueDate))) {
            return res.status(400).json({
                success: false,
                message: "Invalid due date",
            });
        }

        // Validate assignedTo
        if (
            assignedTo &&
            !mongoose.Types.ObjectId.isValid(assignedTo)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid assigned user ID",
            });
        }

        // Validate title
        if (
            title !== undefined &&
            (typeof title !== "string" || title.trim() === "")
        ) {
            return res.status(400).json({
                success: false,
                message: "Task title is required",
            });
        }

        // Find task
        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        // Find team
        const team = await Team.findById(task.team);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        // Check team membership
        const isMember = team.members.some(
            (member) => member.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this team",
            });
        }

        // Check whether user is team owner
        const isOwner = team.owner.toString() === req.user.id;

        // Check whether task is assigned to the current user
        const isAssignedUser =
            task.assignedTo &&
            task.assignedTo.toString() === req.user.id;

        // MEMBER PERMISSIONS
        if (!isOwner) {

            // Member can only update their assigned task's status
            if (!isAssignedUser) {
                return res.status(403).json({
                    success: false,
                    message: "You can only update tasks assigned to you",
                });
            }

            // Members can only update status
            const allowedFields = ["status"];

            const submittedFields = Object.keys(req.body);

            const invalidFields = submittedFields.filter(
                (field) => !allowedFields.includes(field)
            );

            if (invalidFields.length > 0) {
                return res.status(403).json({
                    success: false,
                    message: "Members can only update task status",
                });
            }

            if (status !== undefined) {
                task.status = status;
            }

        } else {

            // OWNER PERMISSIONS

            if (title !== undefined) task.title = title.trim();
            if (description !== undefined) task.description = description;
            if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
            if (status !== undefined) task.status = status;
            if (priority !== undefined) task.priority = priority;
            if (dueDate !== undefined) task.dueDate = dueDate || null;

            // Validate assigned user belongs to team
            if (assignedTo) {
                const isAssignedMember = team.members.some(
                    (member) => member.toString() === assignedTo
                );

                if (!isAssignedMember) {
                    return res.status(400).json({
                        success: false,
                        message: "Assigned user must be a team member",
                    });
                }
            }
        }

        // Handle completedAt timestamp
if (status !== undefined) {
    if (status === "completed" && task.status === "completed" && !task.completedAt) {
        task.completedAt = new Date();
    }
    else if (status === "completed" && task.status !== "completed") {
        task.completedAt = new Date();
    }
    else if (status !== "completed") {
        task.completedAt = null;
    }
}

await task.save();

        // Record task update activity
          await Activity.create({
              team: task.team,
               user: req.user.id,
               task: task._id,
              action: "task_updated",
            details: `Updated task: ${task.title}`,
            });

        const updatedTask = await Task.findById(task._id)
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email")
            .populate("team", "name");

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task: updatedTask,
        });

    } catch (error) {
        console.error("Update Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
});

// DELETE TASK (ONLY TEAM OWNER CAN DELETE)


const deleteTask = asyncHandler(async (req, res) => {
    try {
        const task = await Task.findById(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        // Check whether the user belongs to the team
        const team = await Team.findById(task.team);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        // Only the team owner can delete tasks
        if (team.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Only the team owner can delete tasks",
            });
        }

        // Record task deletion activity before deleting the task
        await Activity.create({
            team: task.team,
            user: req.user.id,
            task: task._id,
            action: "task_deleted",
            details: `Deleted task: ${task.title}`,
        });

        await Task.findByIdAndDelete(req.params.taskId);

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});



// ==========================================
// GET TEAM TASK STATISTICS
// ==========================================
const getTaskStats = asyncHandler(async (req, res) => {
    try {
        const { teamId } = req.params;
        const { dateFrom, dateTo } = req.query;

        // Find team
        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        // Check team membership
        const isMember = team.members.some(
            (member) => member.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this team",
            });
        }

        // Get task statistics
        // Date filter for analytics
const dateFilter = {};

if (dateFrom || dateTo) {
    dateFilter.createdAt = {};

    if (dateFrom) {
        dateFilter.createdAt.$gte = new Date(dateFrom);
    }

    if (dateTo) {
        const endDate = new Date(dateTo);
        endDate.setUTCHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = endDate;
    }
}

// Get task statistics
const totalTasks = await Task.countDocuments({
    team: teamId,
    ...dateFilter,
});
       const pendingTasks = await Task.countDocuments({
    team: teamId,
    status: "pending",
    ...dateFilter,
});

const inProgressTasks = await Task.countDocuments({
    team: teamId,
    status: "in-progress",
    ...dateFilter,
});

// Count overdue tasks
const overdueTasks = await Task.countDocuments({
    team: teamId,
    status: { $ne: "completed" },
    dueDate: { $lt: new Date() },
});

// Count tasks due within the next 7 days
const nextWeek = new Date();
nextWeek.setDate(nextWeek.getDate() + 7);

const dueSoonTasks = await Task.countDocuments({
    team: teamId,
    status: { $ne: "completed" },
    dueDate: {
        $gte: new Date(),
        $lte: nextWeek,
    },
});

const completedDateFilter = {};

if (dateFrom || dateTo) {
    completedDateFilter.completedAt = {};

    if (dateFrom) {
        completedDateFilter.completedAt.$gte = new Date(dateFrom);
    }

    if (dateTo) {
        const endDate = new Date(dateTo);
        endDate.setUTCHours(23, 59, 59, 999);
        completedDateFilter.completedAt.$lte = endDate;
    }
}

const completedTasks = await Task.countDocuments({
    team: teamId,
    status: "completed",
    ...completedDateFilter,
});

        const highPriorityTasks = await Task.countDocuments({
    team: teamId,
    priority: "high",
    ...dateFilter,
});

const mediumPriorityTasks = await Task.countDocuments({
    team: teamId,
    priority: "medium",
    ...dateFilter,
});

const lowPriorityTasks = await Task.countDocuments({
    team: teamId,
    priority: "low",
    ...dateFilter,
});

       const myTasks = await Task.countDocuments({
    team: teamId,
    assignedTo: req.user.id,
    ...dateFilter,
});

const unassignedTasks = await Task.countDocuments({
    team: teamId,
    assignedTo: null,
    ...dateFilter,
});

        // Calculate completion percentage
        const completionPercentage = totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

            // Calculate average task completion time
const completedTasksWithTime = await Task.find({
    team: teamId,
    status: "completed",
    completedAt: { $ne: null },
    ...completedDateFilter,
}).select("createdAt completedAt");

// Get daily task completion trends
const dailyCompletionTrends = await Task.aggregate([
    {
        $match: {
            team: new mongoose.Types.ObjectId(teamId),
            status: "completed",
            completedAt: { $ne: null },
            ...completedDateFilter,
        },
    },
    {
        $group: {
            _id: {
                $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$completedAt",
                },
            },
            count: { $sum: 1 },
        },
    },
    {
        $sort: { _id: 1 },
    },
]);

// Get weekly task completion trends
const weeklyCompletionTrends = await Task.aggregate([
    {
        $match: {
            team: new mongoose.Types.ObjectId(teamId),
            status: "completed",
            completedAt: { $ne: null },
            ...completedDateFilter,
        },
    },
    {
        $group: {
            _id: {
                $dateToString: {
                    format: "%Y-W%V",
                    date: "$completedAt",
                },
            },
            count: { $sum: 1 },
        },
    },
    {
        $sort: { _id: 1 },
    },
]);

let totalCompletionTime = 0;

completedTasksWithTime.forEach((task) => {
    const completionTime =
        new Date(task.completedAt) - new Date(task.createdAt);

    totalCompletionTime += completionTime;
});

// Get task distribution by team member
const taskDistributionByMember = await Task.aggregate([
    {
        $match: {
            team: new mongoose.Types.ObjectId(teamId),
        },
    },
    {
        $group: {
            _id: "$assignedTo",
            totalTasks: { $sum: 1 },
            completedTasks: {
                $sum: {
                    $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
                },
            },
            pendingTasks: {
                $sum: {
                    $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
                },
            },
            inProgressTasks: {
                $sum: {
                    $cond: [{ $eq: ["$status", "in-progress"] }, 1, 0],
                },
            },
        },
    },
    {
    $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "member",
    },
},
{
    $lookup: {
        from: "teams",
        let: { memberId: "$_id" },
        pipeline: [
            {
                $match: {
                    $expr: {
                        $and: [
                            { $eq: ["$members", "$$memberId"] },
                            { $eq: ["$_id", new mongoose.Types.ObjectId(teamId)] }
                        ]
                    }
                }
            }
        ],
        as: "teamInfo"
    }
},
    {
        $unwind: {
            path: "$member",
            preserveNullAndEmptyArrays: true,
        },
    },
    {
    $project: {
        _id: 1,
        totalTasks: 1,
        completedTasks: 1,
        pendingTasks: 1,
        inProgressTasks: 1,
        memberName: "$member.name",
        memberEmail: "$member.email",

        completionPercentage: {
            $cond: [
                { $eq: ["$totalTasks", 0] },
                0,
                {
                    $round: [
                        {
                            $multiply: [
                                { $divide: ["$completedTasks", "$totalTasks"] },
                                100
                            ]
                        },
                        2
                    ]
                }
            ]
        }
    },
},
    {
        $sort: {
            totalTasks: -1,
        },
    },
]);

// Get task distribution by status
const taskDistributionByStatus = await Task.aggregate([
    {
        $match: {
            team: new mongoose.Types.ObjectId(teamId),
        },
    },
    {
        $group: {
            _id: "$status",
            count: { $sum: 1 },
        },
    },
    {
        $sort: {
            count: -1,
        },
    },
]);

// Get task distribution by priority
const taskDistributionByPriority = await Task.aggregate([
    {
        $match: {
            team: new mongoose.Types.ObjectId(teamId),
        },
    },
    {
        $group: {
            _id: "$priority",
            count: { $sum: 1 },
        },
    },
    {
        $sort: {
            count: -1,
        },
    },
]);

// Get daily task creation trends
const dailyTaskCreationTrends = await Task.aggregate([
    {
        $match: {
            team: new mongoose.Types.ObjectId(teamId),
            ...dateFilter,
        },
    },
    {
        $group: {
            _id: {
                $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                },
            },
            count: { $sum: 1 },
        },
    },
    {
        $sort: { _id: 1 },
    },
]);

const taskCreationByMember = await Task.aggregate([
    {
        $match: {
            team: new mongoose.Types.ObjectId(teamId),
        },
    },
    {
        $group: {
            _id: "$createdBy",
            tasksCreated: { $sum: 1 },
        },
    },
    {
        $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "creator",
        },
    },
    {
        $unwind: {
            path: "$creator",
            preserveNullAndEmptyArrays: true,
        },
    },
    {
        $project: {
            _id: 1,
            tasksCreated: 1,
            memberName: "$creator.name",
            memberEmail: "$creator.email",
        },
    },
    { $sort: { tasksCreated: -1 } },
]);

const averageCompletionTime = completedTasksWithTime.length === 0
    ? 0
    : Math.round(
        totalCompletionTime / completedTasksWithTime.length / (1000 * 60 * 60 * 24) * 100
    ) / 100;

        return res.status(200).json({
            success: true,
            statistics: {
                totalTasks,
                pendingTasks,
                inProgressTasks,
                completedTasks,
                highPriorityTasks,
                mediumPriorityTasks,
                lowPriorityTasks,
                myTasks,
                unassignedTasks,
                completionPercentage,
                averageCompletionTime,
                dailyCompletionTrends,
                weeklyCompletionTrends,
                overdueTasks,
                dueSoonTasks,
                taskDistributionByMember,
                taskDistributionByStatus,
                taskDistributionByPriority,
                dailyTaskCreationTrends,
                taskCreationByMember,
            },
        });

    } catch (error) {
        console.error("Get Task Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
});


// ==========================================
// EXPORT CONTROLLERS
// ==========================================
module.exports = {
    createTask,
    getTeamTasks,
    getSingleTask,
    updateTask,
    deleteTask,
    getTaskStats
};
  

