import express from "express";

import {
    registerUser,
    loginUser,
    getMe,
    dismissManagerRejectionNotice
} from "../controllers/user.controller.js";

import { verifyJwt } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.get("/me", verifyJwt, getMe);
router.patch(
    "/manager-request-notice/dismiss",
    verifyJwt,
    dismissManagerRejectionNotice
);

export default router;