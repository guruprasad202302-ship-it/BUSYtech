import mongoose from "mongoose";

import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import { ApiError } from "../utils/ApiError.js";
import User from "../models/user.model.js";
import TaskActivity from "../models/taskActivity.model.js";

const getAssigneeNames = async (ids) => {
  const users = await User.find({ _id: { $in: ids } })
    .select("username email");

  return users.map(user => user.username || user.email);
};

const logTaskActivity = async ({
    task,
    project,
    actor,
    action,
    changes = [],
    comment = ""
}) => {
    return TaskActivity.create({
        task,
        project,
        actor,
        action,
        changes,
        comment
    });
};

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

    await logTaskActivity({
        task: task._id,
        project: project._id,
        actor: req.user._id,
        action: "TASK_CREATED",
        changes: [
            {
                field: "title",
                oldValue: null,
                newValue: task.title
            }
        ]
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

    const changes = [];

    const trackChange = (field, oldValue, newValue) => {
        if (String(oldValue ?? "") !== String(newValue ?? "")) {
            changes.push({ field, oldValue, newValue });
        }
    };

    if (title !== undefined) {
        if (!title.trim()) {
            throw new ApiError(400, "Task title cannot be empty");
        }

        trackChange("title", task.title, title.trim());
        task.title = title.trim();
    }

    if (description !== undefined) {
        const newDescription = description.trim();
        trackChange("description", task.description, newDescription);
        task.description = newDescription;
    }

    if (priority !== undefined) {
        const allowedPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

        if (!allowedPriorities.includes(priority)) {
            throw new ApiError(400, "Invalid task priority");
        }

        trackChange("priority", task.priority, priority);
        task.priority = priority;
    }

    if (dueDate !== undefined) {
        let newDueDate = null;

        if (dueDate !== null && dueDate !== "") {
            newDueDate = new Date(dueDate);

            if (Number.isNaN(newDueDate.getTime())) {
                throw new ApiError(400, "Invalid due date");
            }
        }

        trackChange(
            "dueDate",
            task.dueDate?.toISOString() || null,
            newDueDate?.toISOString() || null
        );

        task.dueDate = newDueDate;
    }

    if (blockingTasks !== undefined) {
        const validBlockers = await validateBlockingTasks(
            blockingTasks,
            task.project,
            task._id
        );

        trackChange(
            "blockingTasks",
            task.blockingTasks.map(String).join(","),
            validBlockers.map(String).join(",")
        );

        task.blockingTasks = validBlockers;
    }

    await task.save();

    if (changes.length > 0) {
        await logTaskActivity({
            task: task._id,
            project: task.project,
            actor: req.user._id,
            action: "TASK_UPDATED",
            changes
        });
    }

    return res.status(200).json({
        success: true,
        message: "Task updated successfully",
        task
    });
};
export const deleteTask = async (req, res) => {
    const { taskId } = req.params
    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }
    const task = await Task.findById(taskId);
    if (!task) {
        throw new ApiError(404, "Task not found")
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
export const updateTaskStatus = async (req, res) => {
    const { taskId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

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

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    await checkProjectAccess(task.project, req.user);

    const currentStatus = task.status;

    // Unblock: restore the previous status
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

        await logTaskActivity({
            task: task._id,
            project: task.project,
            actor: req.user._id,
            action: "STATUS_CHANGED",
            changes: [
                {
                    field: "status",
                    oldValue: "BLOCKED",
                    newValue: task.status
                }
            ]
        });

        return res.status(200).json({
            success: true,
            message: "Task unblocked successfully",
            task
        });
    }

    const allowedTransitions = {
        BACKLOG: ["IN_PROGRESS"],
        IN_PROGRESS: ["IN_REVIEW", "BLOCKED"],
        IN_REVIEW: ["DONE", "BLOCKED"],
        DONE: ["IN_PROGRESS"]
    };

    const allowedStatuses = allowedTransitions[currentStatus] || [];

    if (!allowedStatuses.includes(status)) {
        throw new ApiError(
            400,
            `Cannot move task from ${currentStatus} to ${status}`
        );
    }

    if (status === "DONE" && task.blockingTasks.length > 0) {
        const unfinishedBlockers = await Task.find({
            _id: { $in: task.blockingTasks },
            status: { $ne: "DONE" }
        }).select("title status");

        if (unfinishedBlockers.length > 0) {
            const blockerNames = unfinishedBlockers
                .map(blocker => blocker.title)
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

    await logTaskActivity({
        task: task._id,
        project: task.project,
        actor: req.user._id,
        action: "STATUS_CHANGED",
        changes: [
            {
                field: "status",
                oldValue: currentStatus,
                newValue: status
            }
        ]
    });

    return res.status(200).json({
        success: true,
        message: `Task status changed from ${currentStatus} to ${status}`,
        task
    });
};
export const addTaskAssignees = async (req, res) => {
    const { taskId } = req.params;
    const { assignees } = req.body;

    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

    if (!Array.isArray(assignees) || assignees.length === 0) {
        throw new ApiError(400, "Please provide at least one assignee");
    }

    const uniqueIds = [...new Set(assignees.map(String))];

    if (uniqueIds.some(id => !mongoose.isValidObjectId(id))) {
        throw new ApiError(400, "Invalid user ID");
    }

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    await checkProjectAccess(task.project, req.user);

    const project = await Project.findById(task.project);

    const projectMemberIds = project.members.map(id => id.toString());

    if (uniqueIds.some(id => !projectMemberIds.includes(id))) {
        throw new ApiError(400, "Only project members can be assigned");
    }

    const activeUsers = await User.find({
        _id: { $in: uniqueIds },
        status: "ACTIVE"
    }).select("_id");

    if (activeUsers.length !== uniqueIds.length) {
        throw new ApiError(400, "One or more users are inactive or not found");
    }

    const oldAssignees = task.assignees.map(id => id.toString());
    const added = uniqueIds.filter(id => !oldAssignees.includes(id));

    task.assignees = [...new Set([...oldAssignees, ...uniqueIds])];

    await task.save();

    if (added.length > 0) {
        const addedNames = await getAssigneeNames(addedIds);

await logTaskActivity({
  task: task._id,
  project: task.project,
  actor: req.user._id,
  action: "ASSIGNEES_CHANGED",
  changes: [
    {
      field: "assignees_added",
      oldValue: [],
      newValue: addedNames
    }
  ]
});
    }

    await task.populate("assignees", "username email");

    return res.status(200).json({
        success: true,
        message: "Assignees added successfully",
        task
    });
};
export const updateTaskAssignees = async (req, res) => {
    const { taskId } = req.params;
    const { assignees } = req.body;

    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

    if (!Array.isArray(assignees)) {
        throw new ApiError(400, "Assignees must be an array");
    }

    for (const userId of assignees) {
        if (!mongoose.isValidObjectId(userId)) {
            throw new ApiError(400, "Invalid user ID in assignees");
        }
    }

    const uniqueAssignees = [...new Set(assignees.map(String))];

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    await checkProjectAccess(task.project, req.user);

    const project = await Project.findById(task.project);

    if (!project || project.isArchived) {
        throw new ApiError(404, "Active project not found");
    }

    const projectMemberIds = project.members.map(id => id.toString());

    const invalidMembers = uniqueAssignees.filter(
        id => !projectMemberIds.includes(id)
    );

    if (invalidMembers.length > 0) {
        throw new ApiError(
            400,
            "Only members of this project can be assigned to its tasks"
        );
    }

    const activeUsers = await User.find({
        _id: { $in: uniqueAssignees },
        status: "ACTIVE"
    }).select("_id");

    if (activeUsers.length !== uniqueAssignees.length) {
        throw new ApiError(
            400,
            "One or more selected users are inactive or do not exist"
        );
    }

    const oldAssignees = task.assignees.map(id => id.toString());

    const added = uniqueAssignees.filter(id => !oldAssignees.includes(id));
    const removed = oldAssignees.filter(id => !uniqueAssignees.includes(id));

    task.assignees = uniqueAssignees;
    await task.save();

    if (added.length > 0 || removed.length > 0) {
        await logTaskActivity({
            task: task._id,
            project: task.project,
            actor: req.user._id,
            action: "ASSIGNEES_CHANGED",
            changes: [
                ...(added.length > 0
                    ? [{ field: "assignees_added", oldValue: null, newValue: added }]
                    : []),
                ...(removed.length > 0
                    ? [{ field: "assignees_removed", oldValue: removed, newValue: null }]
                    : [])
            ]
        });
    }

    await task.populate("assignees", "username email");

    return res.status(200).json({
        success: true,
        message: "Task assignees updated successfully",
        task
    });
};
export const removeTaskAssignee = async (req, res) => {
    const { taskId, userId } = req.params;

    if (
        !mongoose.isValidObjectId(taskId) ||
        !mongoose.isValidObjectId(userId)
    ) {
        throw new ApiError(400, "Invalid task or user ID");
    }

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    await checkProjectAccess(task.project, req.user);

    const isAssigned = task.assignees.some(
        id => id.toString() === userId
    );

    if (!isAssigned) {
        throw new ApiError(404, "User is not assigned to this task");
    }

    task.assignees = task.assignees.filter(
        id => id.toString() !== userId
    );

    await task.save();

    await logTaskActivity({
        task: task._id,
        project: task.project,
        actor: req.user._id,
        action: "ASSIGNEES_CHANGED",
        changes: [
            {
                field: "assignees_removed",
                oldValue: [userId],
                newValue: null
            }
        ]
    });

    await task.populate("assignees", "username email");

    return res.status(200).json({
        success: true,
        message: "Assignee removed successfully",
        task
    });
};

export const getMyTasks = async (req, res) => {
    const userProjects = await Project.find({
        members: req.user._id,
        isArchived: false
    }).select("_id");
    const projectIds = userProjects.map(project => project._id);
    const tasks = await Task.find({
        assignees: req.user._id,
        project: { $in: projectIds }
    })
        .populate("project", "projectKey name")
        .populate("assignees", "username email")
        .populate("createdBy", "username email")
        .sort({ dueDate: 1, updatedAt: -1 });
    return res.status(200).json({
        success: true,
        count: tasks.length,
        tasks
    });
};
export const getTaskActivities = async (req, res) => {
    const { taskId } = req.params;

    if (!mongoose.isValidObjectId(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    await checkProjectAccess(task.project, req.user);

    const activities = await TaskActivity.find({
        task: task._id
    })
        .populate("actor", "username email")
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        count: activities.length,
        activities
    });
};
export const getGlobalTasks = async (req, res) => {
    const {
        search = "",
        project = "",
        status = "",
        priority = "",
        assignee = "",
        overdue = "",
        sortBy = "updatedAt",
        page = 1,
        limit = 10
    } = req.query;

    const projectQuery = {
        isArchived: false
    };

    if (req.user.role !== "MANAGER") {
        projectQuery.members = req.user._id;
    }

    
if (project) {
    let selectedProject;

    if (mongoose.isValidObjectId(project)) {
        selectedProject = await Project.findOne({
            ...projectQuery,
            _id: project
        }).select("_id");
    } else {
        selectedProject = await Project.findOne({
            ...projectQuery,
            projectKey: project.trim().toUpperCase()
        }).select("_id");
    }

    if (!selectedProject) {
        throw new ApiError(404, "Project not found or you don't have access");
    }

    projectQuery._id = selectedProject._id;
}


    const accessibleProjects = await Project.find(projectQuery).select("_id");
    const projectIds = accessibleProjects.map(item => item._id);

    const taskQuery = {
        project: { $in: projectIds }
    };


if (search.trim()) {
    const searchValue = search.trim();

    const matchingProjects = await Project.find({
        ...projectQuery,
        projectKey: {
            $regex: searchValue,
            $options: "i"
        }
    }).select("_id");

    const matchingProjectIds = matchingProjects.map(
        (item) => item._id
    );

    taskQuery.$or = [
        {
            title: {
                $regex: searchValue,
                $options: "i"
            }
        },
        {
            project: {
                $in: matchingProjectIds
            }
        }
    ];
}


    const validStatuses = [
        "BACKLOG",
        "IN_PROGRESS",
        "IN_REVIEW",
        "BLOCKED",
        "DONE"
    ];

    if (status) {
        if (!validStatuses.includes(status)) {
            throw new ApiError(400, "Invalid task status");
        }

        taskQuery.status = status;
    }
    const validPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

    if (priority) {
        if (!validPriorities.includes(priority)) {
            throw new ApiError(400, "Invalid task priority");
        }

        taskQuery.priority = priority;
    }
    if (assignee) {
        if (!mongoose.isValidObjectId(assignee)) {
            throw new ApiError(400, "Invalid assignee ID");
        }

        taskQuery.assignees = assignee;
    }

    if (overdue === "true") {
        taskQuery.dueDate = { $lt: new Date() };

        if (status === "DONE") {
            taskQuery._id = { $exists: false };
        } else if (!status) {
            taskQuery.status = { $ne: "DONE" };
        }
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (currentPage - 1) * pageSize;

    const sortOptions = {
        dueDate: { dueDate: 1, updatedAt: -1 },
        updatedAt: { updatedAt: -1 }
    };

    const sort = sortOptions[sortBy] || sortOptions.updatedAt;

    let tasks;

    if (sortBy === "priority") {
        tasks = await Task.aggregate([
            { $match: taskQuery },
            {
                $addFields: {
                    priorityRank: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$priority", "LOW"] }, then: 1 },
                                { case: { $eq: ["$priority", "MEDIUM"] }, then: 2 },
                                { case: { $eq: ["$priority", "HIGH"] }, then: 3 },
                                { case: { $eq: ["$priority", "URGENT"] }, then: 4 }
                            ],
                            default: 0
                        }
                    }
                }
            },
            { $sort: { priorityRank: -1, updatedAt: -1 } },
            { $skip: skip },
            { $limit: pageSize },
            { $project: { priorityRank: 0 } }
        ]);

        tasks = await Task.populate(tasks, [
            { path: "project", select: "projectKey name" },
            { path: "assignees", select: "username email" },
            { path: "createdBy", select: "username email" }
        ]);
    } else {
        tasks = await Task.find(taskQuery)
            .populate("project", "projectKey name")
            .populate("assignees", "username email")
            .populate("createdBy", "username email")
            .sort(sort)
            .skip(skip)
            .limit(pageSize);
    }

    const total = await Task.countDocuments(taskQuery);

    return res.status(200).json({
        success: true,
        tasks,
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize)
    });
};

export const getDashboardAnalytics = async (req, res) => {
  const projectQuery = { isArchived: false };
  if (req.user.role !== "MANAGER") {
    projectQuery.members = req.user._id;
  }

  const projects = await Project.find(projectQuery).select("_id");
  const projectIds = projects.map((project) => project._id);

  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const nextSevenDays = new Date(now);
  nextSevenDays.setDate(nextSevenDays.getDate() + 7);

  const taskQuery = { project: { $in: projectIds } };

  const [
    openTasks,
    overdueTasks,
    dueThisWeek,
    statusData,
    completedActivities,
  ] = await Promise.all([
    Task.countDocuments({
      ...taskQuery,
      status: { $ne: "DONE" },
    }),

    Task.countDocuments({
      ...taskQuery,
      status: { $ne: "DONE" },
      dueDate: { $lt: now, $ne: null },
    }),

    Task.countDocuments({
      ...taskQuery,
      status: { $ne: "DONE" },
      dueDate: { $gte: now, $lte: nextSevenDays },
    }),

    Task.aggregate([
      { $match: taskQuery },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),

    TaskActivity.find({
      project: { $in: projectIds },
      action: "STATUS_CHANGED",
      createdAt: { $gte: sevenDaysAgo, $lte: now },
      changes: {
        $elemMatch: {
          field: "status",
          newValue: "DONE",
          oldValue: { $ne: "DONE" },
        },
      },
    }).select("createdAt"),
  ]);

  const completedThisWeek = completedActivities.length;

  const dailyCompletion = [];

  for (let i = 6; i >= 0; i--) {
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    dayStart.setDate(dayStart.getDate() - i);

    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const count = completedActivities.filter((activity) => {
      return (
        activity.createdAt >= dayStart &&
        activity.createdAt < dayEnd
      );
    }).length;

    dailyCompletion.push({
      day: dayStart.toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      completed: count,
    });
  }

  const statusBreakdown = {
    BACKLOG: 0,
    IN_PROGRESS: 0,
    IN_REVIEW: 0,
    BLOCKED: 0,
    DONE: 0,
  };

  statusData.forEach((item) => {
    statusBreakdown[item._id] = item.count;
  });

  return res.status(200).json({
    success: true,
    summary: {
      openTasks,
      overdueTasks,
      dueThisWeek,
      completedThisWeek,
    },
    statusBreakdown,
    dailyCompletion,
  });
};



