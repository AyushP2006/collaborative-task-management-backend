const Team = require("../models/Team");
const User = require("../models/User");
const Activity = require("../models/Activity");
const asyncHandler = require("../utils/asyncHandler");

// ================= CREATE TEAM =================
const createTeam = asyncHandler(async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validate team name
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team name is required",
      });
    }

    // Create team
    const team = await Team.create({
      name: name.trim(),
      description: description || "",
      owner: req.user.id,
      members: [req.user.id],
    });

    res.status(201).json({
      success: true,
      message: "Team created successfully",
      team,
    });
  } catch (error) {
    console.error("Create Team Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ================= GET MY TEAMS =================
const getMyTeams = asyncHandler(async (req, res) => {
  try {
    const teams = await Team.find({
      members: req.user.id,
    })
      .populate("owner", "name email")
      .populate("members", "name email");

    res.status(200).json({
      success: true,
      count: teams.length,
      teams,
    });
  } catch (error) {
    console.error("Get Teams Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ================= ADD MEMBER =================
const addMember = asyncHandler(async (req, res) => {
  try {
    const { email } = req.body;
    const { teamId } = req.params;

    // Validate email
    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Member email is required",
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

    // Check team owner
    if (team.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the team owner can add members",
      });
    }

    // Find user by email
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with this email does not exist",
      });
    }

    // Check duplicate member
    const isMember = team.members.some(
      (memberId) => memberId.toString() === user._id.toString()
    );

    if (isMember) {
      return res.status(409).json({
        success: false,
        message: "User is already a team member",
      });
    }

    // Add member
    team.members.push(user._id);

    await team.save();

   // Record member addition activity
await Activity.create({
    team: team._id,
    user: req.user.id,
    task: null,
    action: "member_added",
    details: `Added member: ${user.name} (${user.email})`,
});

    // Populate team details
    await team.populate("owner", "name email");
    await team.populate("members", "name email");

    res.status(200).json({
      success: true,
      message: "Member added successfully",
      team,
    });
  } catch (error) {
    console.error("Add Member Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ================= REMOVE MEMBER =================
const removeMember = asyncHandler(async (req, res) => {
  try {
    const { teamId, memberId } = req.params;

    // Find team
    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Check team owner
    if (team.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the team owner can remove members",
      });
    }

    // Prevent owner from removing themselves
    if (team.owner.toString() === memberId) {
      return res.status(400).json({
        success: false,
        message: "Team owner cannot be removed",
      });
    }

    // Check whether member belongs to team
    const isMember = team.members.some(
      (member) => member.toString() === memberId
    );

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "Member not found in this team",
      });
    }

    // Find member details before removing
const removedUser = await User.findById(memberId);

if (!removedUser) {
  return res.status(404).json({
    success: false,
    message: "User not found",
  });
}

    // Remove member
    team.members = team.members.filter(
      (member) => member.toString() !== memberId
    );

    await team.save();
    
    // Record member removal activity
    await Activity.create({
        team: team._id,
        user: req.user.id,
        task: null,
        action: "member_removed",
        details: `Removed member: ${removedUser.name} (${removedUser.email})`,
    });

    // Populate team details
    await team.populate("owner", "name email");
    await team.populate("members", "name email");

    res.status(200).json({
      success: true,
      message: "Member removed successfully",
      team,
    });
  } catch (error) {
    console.error("Remove Member Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ================= EXPORT FUNCTIONS =================
module.exports = {
  createTeam,
  getMyTeams,
  addMember,
  removeMember,
};