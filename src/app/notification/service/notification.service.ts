import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { TOKENS } from "../../../lib/di/tokens";
import { assertValidObjectId } from "../../../lib/utils/validation";
import { NotificationRepository } from "../repository/notification.repository";
import { CreateNotificationDto } from "../dto/notification.dto";
import { NotificationType } from "../interface/notification.interface";
import { NotificationDocument } from "../model/notification.model";
import { notificationNotFound, notNotificationOwner } from "../errors";

@injectable()
export class NotificationService {
    constructor(
        @inject(TOKENS.NotificationRepository) private readonly notificationRepository: NotificationRepository
    ) {}

    createNotification = async (dto: CreateNotificationDto): Promise<NotificationDocument | null> => {
        const senderId = assertValidObjectId(dto.senderId, "senderId");
        const recipientId = assertValidObjectId(dto.recipientId, "recipientId");
        const postId = assertValidObjectId(dto.postId, "postId");
        const commentId = assertValidObjectId(dto.commentId, "commentId");

        if (senderId === recipientId) {
            return null;
        }

        const defaultMessage =
            dto.type === NotificationType.REPLY
                ? "replied to your comment"
                : "commented on your post";

        return await this.notificationRepository.create({
            senderId: new Types.ObjectId(senderId),
            recipientId: new Types.ObjectId(recipientId),
            postId: new Types.ObjectId(postId),
            commentId: new Types.ObjectId(commentId),
            type: dto.type,
            message: dto.message?.trim() || defaultMessage,
            isSeen: false,
        });
    };

    getUserNotifications = async (
        userId: string
    ): Promise<{ notifications: NotificationDocument[]; unseenCount: number }> => {
        const validUserId = assertValidObjectId(userId, "userId");
        const [notifications, unseenCount] = await Promise.all([
            this.notificationRepository.findByRecipient(validUserId),
            this.notificationRepository.countUnseen(validUserId),
        ]);
        return { notifications, unseenCount };
    };

    markNotificationAsSeen = async (
        notificationId: string,
        userId: string
    ): Promise<NotificationDocument> => {
        const validNotificationId = assertValidObjectId(notificationId, "notificationId");
        const validUserId = assertValidObjectId(userId, "userId");

        const existing = await this.notificationRepository.getOne({
            _id: new Types.ObjectId(validNotificationId),
        });
        if (!existing) throw notificationNotFound;
        if (existing.recipientId.toString() !== validUserId) throw notNotificationOwner;

        const updated = await this.notificationRepository.markAsSeen(validNotificationId, validUserId);
        if (!updated) throw notificationNotFound;
        return updated;
    };

    markAllNotificationsAsSeen = async (userId: string): Promise<{ modifiedCount: number }> => {
        const validUserId = assertValidObjectId(userId, "userId");
        const result = await this.notificationRepository.markAllAsSeen(validUserId);
        return { modifiedCount: result.modifiedCount ?? 0 };
    };

    deleteNotification = async (notificationId: string, userId: string): Promise<void> => {
        const validNotificationId = assertValidObjectId(notificationId, "notificationId");
        const validUserId = assertValidObjectId(userId, "userId");

        const existing = await this.notificationRepository.getOne({
            _id: new Types.ObjectId(validNotificationId),
        });
        if (!existing) throw notificationNotFound;
        if (existing.recipientId.toString() !== validUserId) throw notNotificationOwner;

        await this.notificationRepository.delete({ _id: new Types.ObjectId(validNotificationId) });
    };

    deleteByCommentIds = async (commentIds: Types.ObjectId[]): Promise<number> => {
        const result = await this.notificationRepository.deleteByCommentIds(commentIds);
        return result.deletedCount ?? 0;
    };
}
