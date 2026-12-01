const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Collaborative Task Management API",
            version: "1.0.0",
            description: "API documentation for the Collaborative Task Management Platform",
        },

        servers: [
           {
               url: "https://collaborative-task-management-backend.onrender.com/api/v1",
               description: "Production server (Render)",
            },
            {
               url: "http://localhost:5000/api/v1",
               description: "Development server (Local)",
             },
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },

    apis: ["./routes/*.js", "./server.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;