const Activity = require("../models/Activity");
const Team = require("../models/Team");
const asyncHandler = require("../utils/asyncHandler");

// Get team activities
const getTeamActivities = asyncHandler(async (req, res) => {
    try {
        const { teamId } = req.params;

        // Pagination
         const page = Math.max(1, parseInt(req.query.page) || 1);
         const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
         const skip = (page - 1) * limit;

        // Check whether the team exists
        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        // Check whether the user is a team member
        const isMember = team.members.some(
            (memberId) => memberId.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this team",
            });
        }
         
        const totalActivities = await Activity.countDocuments({ team: teamId });

        // Fetch team activities
        const activities = await Activity.find({ team: teamId })
            .populate("user", "name email")
            .populate("task", "title")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
    success: true,
    count: activities.length,
    totalActivities,
    currentPage: page,
    totalPages: Math.ceil(totalActivities / limit),
    activities,
});

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

module.exports = { getTeamActivities };