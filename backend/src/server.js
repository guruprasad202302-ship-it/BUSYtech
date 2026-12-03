import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import managerRoutes from "./routes/manager.routes.js";
import authRoutes from "./routes/auth.routes.js";
import projectRoutes from "./routes/project.routes.js"
import taskRoutes from "./routes/task.routes.js"

import { ApiError } from "./utils/ApiError.js";

const server = express();

server.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

server.use(express.json({
    limit: "16kb"
}));
server.use(cookieParser());

server.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}));


server.get("/healthCheck", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "API is running"
    });
});

server.use("/api/auth", authRoutes);
server.use("/api/manager", managerRoutes);
server.use("/api/projects",projectRoutes)
server.use("/api/tasks",taskRoutes)












server.use((req, res, next) => {
    next(new ApiError(404, "Route not found"));
});

server.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;

    if (statusCode === 500) {
        console.error(err);
    }

    return res.status(statusCode).json({
        success: false,
        message: err.message || "Internal server error"
    });
});

export { server };