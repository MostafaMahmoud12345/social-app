import { NotificationType } from "../interface/notification.interface";

export interface CreateNotificationDto {
    senderId: string;
    recipientId: string;
    postId: string;
    commentId: string;
    type: NotificationType;
    message?: string;
}
