const Joi = require("joi");

const createTaskSchema = Joi.object({
    title: Joi.string().trim().min(3).max(100).required().messages({
        "string.empty": "Task title is required",
        "string.min": "Title must be at least 3 characters",
        "string.max": "Title cannot exceed 100 characters",
    }),

    description: Joi.string().trim().max(1000).allow("").optional(),

    teamId: Joi.string().required().messages({
        "string.empty": "Team ID is required",
    }),

    assignedTo: Joi.string().allow(null, "").optional(),

    priority: Joi.string()
        .valid("low", "medium", "high")
        .optional()
        .messages({
            "any.only": "Priority must be low, medium, or high",
        }),

    status: Joi.string()
        .valid("pending", "in-progress", "completed")
        .optional()
        .messages({
            "any.only": "Status must be pending, in-progress, or completed",
        }),

    dueDate: Joi.date().allow(null).optional().messages({
        "date.base": "Due date must be a valid date",
    }),
});


const updateTaskSchema = Joi.object({
    title: Joi.string().trim().min(3).max(100).optional().messages({
        "string.min": "Title must be at least 3 characters",
        "string.max": "Title cannot exceed 100 characters",
    }),

    description: Joi.string().trim().max(1000).allow("").optional(),

    assignedTo: Joi.string().allow(null, "").optional(),

    priority: Joi.string()
        .valid("low", "medium", "high")
        .optional()
        .messages({
            "any.only": "Priority must be low, medium, or high",
        }),

    status: Joi.string()
        .valid("pending", "in-progress", "completed")
        .optional()
        .messages({
            "any.only": "Status must be pending, in-progress, or completed",
        }),

    dueDate: Joi.date().allow(null).optional().messages({
        "date.base": "Due date must be a valid date",
    }),
}).min(1).messages({
    "object.min": "At least one field is required to update a task",
});

const taskQuerySchema = Joi.object({
    status: Joi.string()
        .valid("pending", "in-progress", "completed")
        .optional(),

    priority: Joi.string()
        .valid("low", "medium", "high")
        .optional(),

    assignedTo: Joi.string().optional(),

    search: Joi.string().trim().max(100).optional(),

    overdue: Joi.boolean().optional(),
    
    dueAfter: Joi.date().optional(),
    dueBefore: Joi.date().optional(),

    dateFrom: Joi.date().optional(),
    dateTo: Joi.date().optional(),


    sortBy: Joi.string()
    .valid("createdAt", "dueDate", "priority", "title")
    .optional(),

order: Joi.string()
    .valid("asc", "desc")
    .optional(),

    page: Joi.number()
        .integer()
        .min(1)
        .optional(),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .optional(),
}).custom((value, helpers) => {
    if (value.dateFrom && value.dateTo) {
        const from = new Date(value.dateFrom);
        const to = new Date(value.dateTo);

        if (from > to) {
            return helpers.message(
    "dateFrom must be earlier than or equal to dateTo"
);
        }
    }

    return value;
});

module.exports = { createTaskSchema, updateTaskSchema, taskQuerySchema };
