import express from "express";

import {
    registerUser,
    loginUser,
    getMe,
    dismissManagerRejectionNotice,
    logoutUser
} from "../controllers/user.controller.js";

import { verifyJwt } from "../middleware/auth.middleware.js";


const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

router.get("/me", verifyJwt, getMe);
router.patch(
    "/manager-request-notice/dismiss",
    verifyJwt,
    dismissManagerRejectionNotice
);

export default router;