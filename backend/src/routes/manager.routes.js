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

router.patch("/requests/:id/approve", acceptManagerRequest);

router.patch("/requests/:id/reject", rejectManagerRequest);

export default router;