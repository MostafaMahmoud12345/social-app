import { HydratedDocument, Types } from "mongoose";
import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { IMessage, onModel } from "../interface/message.interface";
import { Message } from "../model/message.model";

@injectable()
export class MessageRepository extends AbstractRepository<IMessage> {
    constructor() {
        super(Message);
    }

    async findPrivateConversation(
        userId: string,
        friendId: string
    ): Promise<HydratedDocument<IMessage>[]> {
        const userObjectId = new Types.ObjectId(userId);
        const friendObjectId = new Types.ObjectId(friendId);

        return await this.model
            .find({
                onModel: onModel.User,
                $or: [
                    { from: userObjectId, to: friendObjectId },
                    { from: friendObjectId, to: userObjectId },
                ],
            })
            .sort({ createdAt: 1 })
            .populate([
                { path: "from", select: "userName profilePicturePath" },
                { path: "to", select: "userName profilePicturePath" },
            ]);
    }

    async findGroupConversation(groupId: string): Promise<HydratedDocument<IMessage>[]> {
        return await this.model
            .find({
                to: new Types.ObjectId(groupId),
                onModel: onModel.Group,
            })
            .sort({ createdAt: 1 })
            .populate([{ path: "from", select: "userName profilePicturePath" }]);
    }
}