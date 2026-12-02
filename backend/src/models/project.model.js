

import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        projectKey: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
            minlength: 2,
            maxlength: 10
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 1000
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        members: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],

        isArchived: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);


projectSchema.index({ members: 1, isArchived: 1 });

const Project = mongoose.model("Project", projectSchema);

export default Project;
