import mongoose from "mongoose";
import Project from "../models/project.model.js";
import { ApiError } from "../utils/ApiError.js"
import User from '../models/user.model.js';
import Task from "../models/task.model.js";

export const createProject = async (req, res) => {
    const { projectKey, name, description } = req.body

    if (typeof projectKey !== "string" || !projectKey.trim() || typeof name !== "string" || !name.trim()) {
        throw new ApiError(400, "Project key and name are required");
    }
    const normalizedKey = projectKey.trim().toUpperCase()
    if (!/^[A-Z0-9-]{2,10}$/.test(normalizedKey)) {
        throw new ApiError(
            400,
            "Project key must be 2-10 characters ie.letters, numbers or hyphens"
        );
    }
    const existingProject = await Project.findOne({
        projectKey: normalizedKey
    })
    if (existingProject) {
        throw new ApiError(400, "porject key already exist")
    }

    const project = await Project.create({
        projectKey: normalizedKey,
        name,
        description: description?.trim() || "",
        owner: req.user._id,
        members: [req.user._id]
    })

    return res.status(200).json({
        success: true,
        message: "project created succesfully",
        project
    })

}
export const getProjects = async (req, res) => {
    const projects = await Project.find({
        members: req.user._id,
        isArchived: false
    }).populate("owner", "username email")
        .populate("members", "username email")
        .sort({ createdAt: -1 })

    return res.status(200).json({
        success: true,
        message: "all projects are fetched",
        projects
    })

}
export const getProjectById = async (req, res) => {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "invalid project id")
    }
    const project = await Project.findOne({
        _id: id,
        members: req.user._id,
        isArchived: false
    }).populate("owner", "username email").populate("members", "username email")

    if (!project) {
        throw new ApiError(400, "no project found")
    }
    return res.status(200).json({
        success: true,
        message: "project found",
        project
    })
}
export const updateProject = async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "invalid projectId");
    }
    if (name !== undefined && !name.trim()) {
        throw new ApiError(400, "project name cannot be empty");
    }
    const project = await Project.findById(id);
    if (!project) {
        throw new ApiError(404, "project not found");
    }
    if (project.isArchived) {
        throw new ApiError(400, "restore before editing");
    }
    if (name !== undefined) {
        project.name = name.trim();
    }
    if (description !== undefined) {
        project.description = description.trim();
    }
    await project.save();
    return res.status(200).json({
        success: true,
        message: "Project updated successfully",
        project
    });
};
export const archiveProject = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid project ID");
    }
    const project = await Project.findById(id);
    if (!project) {
        throw new ApiError(404, "Project not found");
    }
    if (project.isArchived) {
        throw new ApiError(400, "Project is already archived");
    }
    project.isArchived = true;
    await project.save();
    return res.status(200).json({
        success: true,
        message: "Project archived successfully"
    });
};
export const restoreProject = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid project ID");
    }
    const project = await Project.findById(id);
    if (!project) {
        throw new ApiError(404, "Project not found");
    }
    if (!project.isArchived) {
        throw new ApiError(400, "Project is not archived");
    }
    project.isArchived = false;
    await project.save();
    return res.status(200).json({
        success: true,
        message: "project has been restored",
        project
    });
};

export const addProjectMember = async (req, res) => {
    const { id } = req.params;
    const { userId, email } = req.body;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid project ID");
    }

    const project = await Project.findById(id);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    if (project.isArchived) {
        throw new ApiError(400, "Cannot add members to an archived project");
    }

    const user = userId
        ? await User.findOne({ _id: userId, status: "ACTIVE" })
        : await User.findOne({
            email: email?.trim().toLowerCase(),
            status: "ACTIVE"
        });

    if (!user) {
        throw new ApiError(404, "Active user not found");
    }

    const alreadyMember = project.members.some(
        member => member.toString() === user._id.toString()
    );

    if (alreadyMember) {
        throw new ApiError(409, "User is already a project member");
    }

    project.members.push(user._id);
    await project.save();
    await project.populate("members", "username email");

    return res.status(200).json({
        success: true,
        message: "Member added successfully",
        project
    });
};


export const removeProjectMember = async (req, res) => {
    const { id, userId } = req.params;

    if (
        !mongoose.isValidObjectId(id) ||
        !mongoose.isValidObjectId(userId)
    ) {
        throw new ApiError(400, "Invalid project or user ID");
    }

    const project = await Project.findById(id);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    if (project.isArchived) {
        throw new ApiError(400, "Cannot modify an archived project");
    }

    if (project.owner.toString() === userId) {
        throw new ApiError(400, "Project owner cannot be removed");
    }

    const isMember = project.members.some(
        member => member.toString() === userId
    );

    if (!isMember) {
        throw new ApiError(404, "User is not a project member");
    }

    project.members = project.members.filter(
        member => member.toString() !== userId
    );

    await project.save();

    // Automatically unassign this user from every task in this project.
    await Task.updateMany(
        { project: project._id },
        { $pull: { assignees: userId } }
    );

    return res.status(200).json({
        success: true,
        message: "Member removed and unassigned from project tasks"
    });
};

export const getArchivedProjects = async (req, res) => {
    const projects = await Project.find({
        isArchived: true
    })
        .populate("owner", "username email")
        .populate("members", "username email")
        .sort({ updatedAt: -1 });

    return res.status(200).json({
        success: true,
        count: projects.length,
        projects
    });
};
