import { Types } from "mongoose";

export enum NotificationType {
    COMMENT = "comment",
    REPLY = "reply",
}

export interface INotification {
    senderId: Types.ObjectId;
    recipientId: Types.ObjectId;
    postId: Types.ObjectId;
    commentId: Types.ObjectId;
    type: NotificationType;
    message: string;
    isSeen: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
