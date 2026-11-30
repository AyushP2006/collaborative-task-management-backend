const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, {
            abortEarly: false,
            allowUnknown: false,
        });

        if (error) {
            const errors = error.details.map((detail) => detail.message);

            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors,
            });
        }

        next();
    };
};

const validateQuery = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.query, {
            abortEarly: false,
            allowUnknown: false,
        });

        if (error) {
            const errors = error.details.map((detail) => detail.message);

            return res.status(400).json({
                success: false,
                message: "Query validation failed",
                errors,
            });
        }

        next();
    };
};

module.exports = { validateRequest, validateQuery };