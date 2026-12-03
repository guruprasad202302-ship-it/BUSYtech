import express from "express";

import {
    getTaskById,updateTask,deleteTask,updateTaskStatus,addTaskAssignees,updateTaskAssignees,removeTaskAssignee,
    getMyTasks,
    getTaskActivities,getGlobalTasks, getDashboardAnalytics,
} from "../controllers/task.controller.js";

import { verifyJwt } from "../middleware/auth.middleware.js";
import { managerOnly } from "../middleware/manager.middleware.js";

const router = express.Router();

router.use(verifyJwt);

router.get("/my-tasks", getMyTasks);
router.get("/global", getGlobalTasks);
router.get("/dashboard-analytics", getDashboardAnalytics);

router.get("/:taskId", getTaskById);
router.post("/:taskId", updateTask);
router.post("/:taskId/status", updateTaskStatus);

router.post("/:taskId/assignees", addTaskAssignees);
router.put("/:taskId/assignees", updateTaskAssignees);
router.delete("/:taskId/assignees/:userId", removeTaskAssignee);
router.get("/:taskId/activities", getTaskActivities);

router.delete("/:taskId", managerOnly, deleteTask);

export default router;
