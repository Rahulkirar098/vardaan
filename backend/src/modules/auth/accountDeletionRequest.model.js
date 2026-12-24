const mongoose = require("mongoose");

const accountDeletionRequestSchema = new mongoose.Schema(
    {
        referenceId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        fullName: {
            type: String,
            required: true,
            trim: true,
        },
        hospitalOrEmployeeId: {
            type: String,
            trim: true,
            default: null,
        },
        reason: {
            type: String,
            trim: true,
            default: null,
        },
        additionalDetails: {
            type: String,
            trim: true,
            default: null,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        hospitalId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
            default: null,
        },
        status: {
            type: String,
            enum: ["PENDING", "VERIFIED", "COMPLETED", "CANCELLED"],
            default: "PENDING",
        },
        estimatedCompletionAt: {
            type: Date,
            required: true,
        },
        source: {
            type: String,
            default: "web",
        },
    },
    {
        timestamps: true,
    }
);

const AccountDeletionRequest = mongoose.model(
    "AccountDeletionRequest",
    accountDeletionRequestSchema
);

module.exports = AccountDeletionRequest;
