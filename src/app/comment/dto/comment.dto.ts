import { Types } from "mongoose";

export interface CreateCommentDto {
    content: string;
    parentId?: string | null;
}

export interface UpdateCommentDto {
    content: string;
}

export interface ICommentTreeNode {
    _id: Types.ObjectId;
    content: string;
    userId: unknown;
    postId: Types.ObjectId;
    parentId: Types.ObjectId | null;
    createdAt?: Date;
    updatedAt?: Date;
    replies: ICommentTreeNode[];
}
