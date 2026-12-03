import User from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { generateToken } from "../utils/generateToken.js";


export const registerUser = async (req, res) => {
    const { username, email, password, accountType } = req.body;

    if (!username?.trim() || !email?.trim() || !password) {
        throw new ApiError(400, "Please provide all required credentials");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must contain at least 8 characters");
    }

    if (accountType && !["MEMBER", "MANAGER"].includes(accountType)) {
        throw new ApiError(400, "Invalid account type");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        throw new ApiError(409, "Email already exists");
    }

    const isManagerRequest = accountType === "MANAGER";

    const user = await User.create({
        username: username.trim(),
        email: normalizedEmail,
        password,
        role: "MEMBER",
        status: "ACTIVE",

        managerRequestStatus: isManagerRequest
            ? "PENDING"
            : "NONE"
    });

    return res.status(201).json({
        success: true,
        message: isManagerRequest
            ? "Manager role requested.please wait"
            : "Registration successful. now log in.",

        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            status: user.status,
            managerRequestStatus: user.managerRequestStatus
        }
    });
};

export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
        throw new ApiError(401, "Invalid email or password");
    }

    if (user.status !== "ACTIVE") {
        throw new ApiError(403, "Your account is not active");
    }

    const accessToken = generateToken(user._id);

const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
};

    return res.status(200)
        .cookie("accessToken", accessToken, options)
        .json({
            success: true,
            message: "Login successful",
            token:accessToken,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                status: user.status,
                managerRequestStatus: user.managerRequestStatus,
                showManagerRejectionNotice:
                    user.managerRequestStatus === "REJECTED" &&
                    !user.managerRequestNoticeDismissedAt
            }
        });
};

export const logoutUser = async (req, res) => {
const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
};

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .json({
            success: true,
            message: "Logged out successfully"
        });
};

export const getMe = async (req, res) => {
    const user = req.user;

    return res.status(200).json({
        success: true,
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            status: user.status,
            managerRequestStatus: user.managerRequestStatus,

            showManagerRejectionNotice:
                user.managerRequestStatus === "REJECTED" &&
                !user.managerRequestNoticeDismissedAt
        }
    });
};

export const dismissManagerRejectionNotice = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.managerRequestStatus !== "REJECTED") {
        throw new ApiError(400, "No rejected Manager request notification exists");
    }

    if (!user.managerRequestNoticeDismissedAt) {
        user.managerRequestNoticeDismissedAt = new Date();
        await user.save();
    }

    return res.status(200).json({
        success: true,
        message: "Notification dismissed successfully",
        showManagerRejectionNotice: false
    });
};