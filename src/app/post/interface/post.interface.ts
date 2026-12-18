import { Types } from "mongoose";
import { IUser } from "../../user/interface/user.interface";

export interface IPost {
    content: string;
    userId: Types.ObjectId;
    user?: IUser;
    allowComment?: boolean;
    commentCount: number;
    reactionCount: number;
    createdAt?: Date;
    updatedAt?: Date;
}
