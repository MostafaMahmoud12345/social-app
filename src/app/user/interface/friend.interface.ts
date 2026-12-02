import { Types } from "mongoose";

export interface IFriend {
    userId: string|Types.ObjectId;
    friendId: string|Types.ObjectId;
    createdAt?:Date

}
