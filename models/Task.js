const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },

    completedAt: {
    type: Date,
    default: null,
},

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Team tasks filtered by status
taskSchema.index({ team: 1, status: 1 });

// Team tasks filtered by priority
taskSchema.index({ team: 1, priority: 1 });

// Team tasks sorted by creation date
taskSchema.index({ team: 1, createdAt: -1 });

// Filter tasks by assigned user within a team
taskSchema.index({ team: 1, assignedTo: 1 });

// Filter tasks by due date within a team
taskSchema.index({ team: 1, dueDate: 1 });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;