import express from "express";

import {
    acceptManagerRequest,
    getManagerRequest,
    rejectManagerRequest
} from "../controllers/manager.controller.js";

import { verifyJwt } from "../middleware/auth.middleware.js";
import { managerOnly } from "../middleware/manager.middleware.js";

const router = express.Router();

router.use(verifyJwt, managerOnly);

router.get("/requests", getManagerRequest);

router.post("/requests/:id/approve", acceptManagerRequest);

router.post("/requests/:id/reject", rejectManagerRequest);

export default router;