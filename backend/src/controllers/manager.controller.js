import User from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";



export const getManagerRequest = async (req, res) => {
    const requests = await User.find({
        managerRequestStatus: "PENDING",
        role: "MEMBER",
        status: "ACTIVE"
    }).select("username email createdAt");

    return res.status(200).json({
        success: true,
        message: "Manager requests fetched successfully",
        count: requests.length,
        requests
    });
};

export const acceptManagerRequest = async (req, res) => {
    const user = await User.findOneAndUpdate(
        {
            _id: req.params.id,
            managerRequestStatus: "PENDING",
            role: "MEMBER"
        },
        {
            $set: {
                role: "MANAGER",
                managerRequestStatus: "APPROVED",
                managerRequestNoticeDismissedAt: null
            }
        },
        { new: true, runValidators: true }
    );

    if (!user) {
        throw new ApiError(404, "Pending Manager request not found");
    }

    return res.status(200).json({
        success: true,
        message: "Manager request approved successfully"
    });
};


export const rejectManagerRequest = async (req, res) => {
    const user = await User.findOneAndUpdate(
        {
            _id: req.params.id,
            managerRequestStatus: "PENDING",
            role: "MEMBER"
        },
        {
            $set: {
                role: "MEMBER",
                status: "ACTIVE",
                managerRequestStatus: "REJECTED",
                managerRequestNoticeDismissedAt: null
            }
        },
        { new: true, runValidators: true }
    );

    if (!user) {
        throw new ApiError(404, "Pending Manager request not found");
    }

    return res.status(200).json({
        success: true,
        message: "Manager request rejected. Member access remains active."
    });
};