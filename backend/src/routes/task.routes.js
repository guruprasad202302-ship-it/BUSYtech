import express from "express";
import {
    getTaskById,updateTask, deleteTask
} from "../controllers/task.controller.js";
import { verifyJwt } from "../middleware/auth.middleware.js";
import { managerOnly } from "../middleware/manager.middleware.js";


const router = express.Router();

router.use(verifyJwt);

router.get("/:taskId", getTaskById);
router.patch("/:taskId", updateTask);

router.delete("/:taskId", managerOnly, deleteTask);

export default router;
