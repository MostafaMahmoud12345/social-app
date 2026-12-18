"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Notification = void 0;
const mongoose_1 = require("mongoose");
const notification_interface_1 = require("../interface/notification.interface");
const schema = new mongoose_1.Schema({
    senderId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    recipientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    postId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Post",
        required: true,
    },
    commentId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Comment",
        required: true,
        index: true,
    },
    type: {
        type: String,
        enum: Object.values(notification_interface_1.NotificationType),
        required: true,
    },
    message: {
        type: String,
        required: true,
        trim: true,
        maxlength: 300,
    },
    isSeen: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
schema.index({ recipientId: 1, isSeen: 1, createdAt: -1 });
exports.Notification = (0, mongoose_1.model)("Notification", schema);
