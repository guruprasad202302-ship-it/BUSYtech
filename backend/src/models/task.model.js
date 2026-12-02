
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
            index: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        priority: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
            default: "MEDIUM"
        },

        status: {
            type: String,
            enum: [
                "BACKLOG",
                "IN_PROGRESS",
                "IN_REVIEW",
                "BLOCKED",
                "DONE"
            ],
            default: "BACKLOG"
        },

        blockedFromStatus: {
            type: String,
            enum: ["IN_PROGRESS", "IN_REVIEW", null],
            default: null
        },

        dueDate: {
            type: Date,
            default: null
        },

        blockingTasks: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task"
        }],

        assignees: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

taskSchema.index({ project: 1, status: 1 });
taskSchema.index({ assignees: 1 });

const Task = mongoose.model("Task", taskSchema);

export default Task;
