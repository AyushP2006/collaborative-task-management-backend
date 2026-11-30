const requiredEnvVariables = ["MONGO_URI", "JWT_SECRET"];

const validateEnv = () => {
    const missingVariables = requiredEnvVariables.filter(
        (variable) => !process.env[variable] || !process.env[variable].trim()
    );

    if (missingVariables.length > 0) {
        console.error(
            `Missing required environment variables: ${missingVariables.join(", ")}`
        );

        process.exit(1);
    }

    const port = process.env.PORT;

    if (port && (isNaN(port) || Number(port) <= 0 || Number(port) > 65535)) {
        console.error("Invalid PORT value. PORT must be between 1 and 65535.");
        process.exit(1);
    }
};

module.exports = validateEnv;