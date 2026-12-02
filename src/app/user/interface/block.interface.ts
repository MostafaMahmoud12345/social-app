import { Types } from "mongoose";

export interface IBlock {
    blockerId: string|Types.ObjectId;
    blockedId: string|Types.ObjectId;
    createdAt?:Date

}
