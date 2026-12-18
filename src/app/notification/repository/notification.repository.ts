import { injectable } from "tsyringe";
import { DeleteResult, Types, UpdateResult } from "mongoose";
import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { INotification } from "../interface/notification.interface";
import { Notification, NotificationDocument } from "../model/notification.model";

@injectable()
export class NotificationRepository extends AbstractRepository<INotification> {
    constructor() {
        super(Notification);
    }

    async findByRecipient(recipientId: string): Promise<NotificationDocument[]> {
        return await this.model
            .find({ recipientId: new Types.ObjectId(recipientId) })
            .sort({ createdAt: -1 })
            .populate("senderId", "userName profilePicturePath");
    }

    async countUnseen(recipientId: string): Promise<number> {
        return await this.count({
            recipientId: new Types.ObjectId(recipientId),
            isSeen: false,
        });
    }

    async markAsSeen(notificationId: string, recipientId: string): Promise<NotificationDocument | null> {
        return await this.update(
            {
                _id: new Types.ObjectId(notificationId),
                recipientId: new Types.ObjectId(recipientId),
            },
            { isSeen: true },
            { new: true }
        );
    }

    async markAllAsSeen(recipientId: string): Promise<UpdateResult> {
        return await this.updateMany(
            {
                recipientId: new Types.ObjectId(recipientId),
                isSeen: false,
            },
            { isSeen: true }
        );
    }

    async deleteByCommentIds(commentIds: Types.ObjectId[]): Promise<DeleteResult> {
        if (commentIds.length === 0) {
            return { acknowledged: true, deletedCount: 0 };
        }
        return await this.deleteMany({
            commentId: { $in: commentIds },
        });
    }
}

export default new NotificationRepository();
