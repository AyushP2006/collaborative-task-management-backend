const express = require("express");
const cors = require("cors");
require("dotenv").config();
const validateEnv = require("./config/validateEnv");
validateEnv();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const helmet = require("helmet");

const authRoutes = require("./routes/authRoutes");
const teamRoutes = require("./routes/teamRoutes");
const taskRoutes = require("./routes/taskRoutes");
const activityRoutes = require("./routes/activityRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const morgan = require("morgan");
const logger = require("./utils/logger");

const protect = require("./middleware/authMiddleware");

const app = express();

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
  });
});


morgan.token("message", (req, res) => {
    return `${req.method} ${req.originalUrl} ${res.statusCode}`;
});

app.use(
    morgan("combined", {
        stream: {
            write: (message) => logger.info(message.trim()),
        },
    })
);
const isProduction = process.env.NODE_ENV === "production";

// ================= MIDDLEWARE =================
app.use(cors());
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                "upgrade-insecure-requests": isProduction ? [] : null,
            },
        },
    })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug middleware
app.use((req, res, next) => {
  console.log("Request Method:", req.method);
  console.log("Request URL:", req.url);
  next();
});

// ================= TEST ROUTE =================
app.post("/test", (req, res) => {
  res.status(200).json({
    success: true,
    receivedData: req.body,
  });
});

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ================= AUTH ROUTES =================
app.use("/api/v1/auth", authRoutes);


/**
 * @swagger
 * /auth/profile:
 *   get:
 *     summary: Get the authenticated user's profile
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Unauthorized - invalid or missing token
 */

// ================= PROTECTED PROFILE ROUTE =================
app.get("/api/v1/auth/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You accessed a protected route!",
    user: req.user,
  });
});

// ================= TEAM ROUTES =================
app.use("/api/v1/teams", teamRoutes);

// ================= TASK ROUTES =================
app.use("/api/v1/tasks", taskRoutes);

app.use("/api/v1/activities", activityRoutes);



app.use(errorMiddleware);

// ================= HOME ROUTE =================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Collaborative Task Management API is running!",
  });
});

// ================= SERVER CONFIGURATION =================
const PORT = process.env.PORT || 5000;
let server;
// ================= START SERVER =================
const startServer = async () => {
  try {
    await connectDB();

 server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

startServer();

// ================= GRACEFUL SHUTDOWN =================
const gracefulShutdown = (signal) => {
  console.log(`${signal} received.`);
  logger.info(`${signal} received. Shutting down gracefully...`);

  

  server.close((err) => {
    

    if (err) {
      console.error("HTTP server shutdown error:", err.message);
      process.exitCode = 1;
      return;
    }

    console.log("HTTP server closed.");

    try {
      

      mongoose.connection.close()
        .then(() => {
          console.log("MongoDB connection closed.");
          console.log("Server closed successfully.");
        })
        .catch((error) => {
          console.error("MongoDB shutdown error:", error.message);
          process.exitCode = 1;
        });
    } catch (error) {
      console.error("Shutdown error:", error.message);
      process.exitCode = 1;
    }
  });

  setTimeout(() => {
    console.error("Shutdown timed out. Forcing shutdown.");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));