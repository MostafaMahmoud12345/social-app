import { HydratedDocument, model, Schema, Types } from "mongoose";
import { INotification, NotificationType } from "../interface/notification.interface";

export type NotificationDocument = HydratedDocument<INotification>;

const schema = new Schema<INotification>(
    {
        senderId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        recipientId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        postId: {
            type: Schema.Types.ObjectId,
            ref: "Post",
            required: true,
        },
        commentId: {
            type: Schema.Types.ObjectId,
            ref: "Comment",
            required: true,
            index: true,
        },
        type: {
            type: String,
            enum: Object.values(NotificationType),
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
    },
    { timestamps: true }
);

schema.index({ recipientId: 1, isSeen: 1, createdAt: -1 });

export const Notification = model<INotification>("Notification", schema);
