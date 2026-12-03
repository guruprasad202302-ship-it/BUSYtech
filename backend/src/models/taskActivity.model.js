
import mongoose from "mongoose";

const taskActivitySchema = new mongoose.Schema(
    {
        task: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            required: true,
            index: true
        },

        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
            index: true
        },

        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        action: {
            type: String,
            enum: [
                "TASK_CREATED",
                "TASK_UPDATED",
                "STATUS_CHANGED",
                "ASSIGNEES_CHANGED",
                "COMMENT_ADDED"
            ],
            required: true
        },

        changes: [
            {
                field: {
                    type: String,
                    required: true
                },
                oldValue: {
                    type: mongoose.Schema.Types.Mixed,
                    default: null
                },
                newValue: {
                    type: mongoose.Schema.Types.Mixed,
                    default: null
                }
            }
        ],

        comment: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

taskActivitySchema.index({ task: 1, createdAt: -1 });
taskActivitySchema.index({ project: 1, createdAt: -1 });

const TaskActivity = mongoose.model(
    "TaskActivity",
    taskActivitySchema
);

export default TaskActivity;
