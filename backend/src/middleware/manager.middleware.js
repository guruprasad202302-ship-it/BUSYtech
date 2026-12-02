import { ApiError } from "../utils/ApiError.js";

export const managerOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "MANAGER") {
        throw new ApiError(
            403,
            "Manager-only action. Access denied."
        );
    }

    next();
};