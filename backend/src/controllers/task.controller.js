
import mongoose from "mongoose";

import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import { ApiError } from "../utils/ApiError.js";

const checkProjectAccess = async (projectId, user) => {
    if (!mongoose.isValidObjectId(projectId)) {
        throw new ApiError(400, "Invalid project ID");
    }
    const query = {
        _id: projectId,
        isArchived: false
    };
    if (user.role !== "MANAGER") {
        query.members = user._id;
    }
    const project = await Project.findOne(query);
    if (!project) {
        throw new ApiError(404, "Project not found or access denied");
    }
    return project;
};

const validateBlockingTasks = async (blockingTasks, projectId, taskId = null) => {
    if (!Array.isArray(blockingTasks)) {
        throw new ApiError(400, "Blocking tasks must be an array");
    }
    const uniqueIds = [...new Set(blockingTasks.map(String))];
    if (uniqueIds.length !== blockingTasks.length) {
        throw new ApiError(400, "Duplicate blocking tasks are not allowed");
    }
    if (taskId && uniqueIds.includes(String(taskId))) {
        throw new ApiError(400, "A task cannot block itself");
    }
    for (const id of uniqueIds) {
        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError(400, "Invalid blocking task ID");
        }
    }
    if (uniqueIds.length === 0) return [];

    const blockers = await Task.find({
        _id: { $in: uniqueIds },
        project: projectId
    }).select("_id");
    if (blockers.length !== uniqueIds.length) {
        throw new ApiError(
            400,
            "All blocking tasks must exist in the same project"
        );
    }
    return blockers.map(task => task._id);
};
export const createTask = async (req, res) => {
    const { projectId } = req.params;
    const {
        title,
        description,
        priority,
        dueDate,
        blockingTasks
    } = req.body;

    const project = await checkProjectAccess(projectId, req.user);
    if (!title?.trim()) {
        throw new ApiError(400, "Task title is required");
    }
    const allowedPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

    if (priority && !allowedPriorities.includes(priority)) {
        throw new ApiError(400, "Invalid task priority");
    }

    let parsedDueDate = null;

    if (dueDate !== undefined && dueDate !== null && dueDate !== "") {
        parsedDueDate = new Date(dueDate);
        if (Number.isNaN(parsedDueDate.getTime())) {
            throw new ApiError(400, "Invalid due date");
        }
    }

    const validBlockers = await validateBlockingTasks(
        blockingTasks ?? [],
        project._id
    );

    const task = await Task.create({
        project: project._id,
        title: title.trim(),
        description: description?.trim() || "",
        priority: priority || "MEDIUM",
        dueDate: parsedDueDate,
        blockingTasks: validBlockers,
        createdBy: req.user._id
    });

    return res.status(201).json({
        success: true,
        message: "Task created successfully",
        task
    });
};
export const getProjectTasks = async (req, res) => {
    const { projectId } = req.params;

    const project = await checkProjectAccess(projectId, req.user);

    const tasks = await Task.find({
        project: project._id
    })
        .populate("assignees", "username email")
        .populate("blockingTasks", "title status priority")
        .populate("createdBy", "username email")
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        count: tasks.length,
        tasks
    });
};
export const getTaskById = async (req, res) => {
    const { taskId } = req.params;

    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

    const task = await Task.findById(taskId)
        .populate("project", "projectKey name members")
        .populate("assignees", "username email")
        .populate("blockingTasks", "title status")
        .populate("createdBy", "username email");

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    const canAccess =
        req.user.role === "MANAGER" ||
        task.project.members.some(
            member => member._id.toString() === req.user._id.toString()
        );

    if (!canAccess) {
        throw new ApiError(403, "You cannot access this task");
    }

    return res.status(200).json({
        success: true,
        task
    });
};
export const updateTask = async (req, res) => {
    const { taskId } = req.params;

    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    await checkProjectAccess(task.project, req.user);

    const {
        title,
        description,
        priority,
        dueDate,
        blockingTasks
    } = req.body;

    if (title !== undefined) {
        if (!title.trim()) {
            throw new ApiError(400, "Task title cannot be empty");
        }
        task.title = title.trim();
    }
    if (description !== undefined) {
        task.description = description.trim();
    }
    if (priority !== undefined) {
        const allowedPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];
        if (!allowedPriorities.includes(priority)) {
            throw new ApiError(400, "Invalid task priority");
        }
        task.priority = priority;
    }
    if (dueDate !== undefined) {
        if (dueDate === null || dueDate === "") {
            task.dueDate = null;
        } else {
            const parsedDate = new Date(dueDate);
            if (Number.isNaN(parsedDate.getTime())) {
                throw new ApiError(400, "Invalid due date");
            }
            task.dueDate = parsedDate;
        }
    }
    if (blockingTasks !== undefined) {
        task.blockingTasks = await validateBlockingTasks(
            blockingTasks,
            task.project,
            task._id
        );
    }
    await task.save();
    return res.status(200).json({
        success: true,
        message: "Task updated successfully",
        task
    });
};
export const deleteTask = async (req, res) => {
    const { taskId } = req.params;
    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }
    const task = await Task.findById(taskId);
    if (!task) {
        throw new ApiError(404, "Task not found");
    }
    await Task.findByIdAndDelete(taskId);
    await Task.updateMany(
        { blockingTasks: taskId },
        { $pull: { blockingTasks: taskId } }
    );
    return res.status(200).json({
        success: true,
        message: "Task deleted successfully"
    });
};




const allowedTransitions = {
    BACKLOG: ["IN_PROGRESS"],
    IN_PROGRESS: ["IN_REVIEW", "BLOCKED"],
    IN_REVIEW: ["DONE", "BLOCKED"],
    DONE: ["IN_PROGRESS"]
};

// Update task status
export const updateTaskStatus = async (req, res) => {
    const { taskId } = req.params;
    const { status } = req.body;

    // Validate task ID
    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

    // Validate requested status
    const validStatuses = [
        "BACKLOG",
        "IN_PROGRESS",
        "IN_REVIEW",
        "BLOCKED",
        "DONE"
    ];

    if (!validStatuses.includes(status)) {
        throw new ApiError(400, "Invalid task status");
    }
    // Find task
    const task = await Task.findById(taskId);
    if (!task) {
        throw new ApiError(404, "Task not found");
    }
    // Check project access and ensure project is not archived
    await checkProjectAccess(task.project, req.user);
    const currentStatus = task.status;
    // Handle unblocking
    if (currentStatus === "BLOCKED") {
        if (status !== task.blockedFromStatus) {
            throw new ApiError(
                400,
                `This task must be restored to ${task.blockedFromStatus} when unblocked`
            );
        }
        task.status = task.blockedFromStatus;
        task.blockedFromStatus = null;
        await task.save();
        return res.status(200).json({
            success: true,
            message: "Task unblocked successfully",
            task
        });
    }
    // Check whether the requested transition is allowed
    const allowedStatuses = allowedTransitions[currentStatus] || [];
    if (!allowedStatuses.includes(status)) {
        throw new ApiError(
            400,
            `Cannot move task from ${currentStatus} to ${status}`
        );
    }
    // Before completing, check whether all blocking tasks are completed
    if (status === "DONE" && task.blockingTasks.length > 0) {
        const unfinishedBlockers = await Task.find({
            _id: { $in: task.blockingTasks },
            status: { $ne: "DONE" }
        }).select("title status");

        if (unfinishedBlockers.length > 0) {
            const blockerNames = unfinishedBlockers
                .map((blocker) => blocker.title)
                .join(", ");

            throw new ApiError(
                400,
                `Cannot complete this task. Blocking tasks are unfinished: ${blockerNames}`
            );
        }
    }
    if (status === "BLOCKED") {
        task.blockedFromStatus = currentStatus;
    }
    task.status = status;
    await task.save();
    return res.status(200).json({
        success: true,
        message: `Task status changed from ${currentStatus} to ${status}`,
        task
    });
};
