import { DeleteResult, Types } from "mongoose";
import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { IComment } from "../interface/comment.interface";
import { Comment, CommentDocument } from "../model/comment.model";

@injectable()
export class CommentRepository extends AbstractRepository<IComment> {
    constructor() {
        super(Comment);
    }

    async findAllByPost(postId: string): Promise<CommentDocument[]> {
        return await this.model
            .find({ postId: new Types.ObjectId(postId) })
            .sort({ createdAt: -1 });
    }

    async findMainCommentsByPost(postId: string): Promise<CommentDocument[]> {
        return await this.model
            .find({
                postId: new Types.ObjectId(postId),
                parentId: null,
            })
            .sort({ createdAt: -1 })
            .populate("userId", "userName profilePicturePath");
    }

    async findRepliesByParent(parentId: string): Promise<CommentDocument[]> {
        return await this.model
            .find({
                parentId: new Types.ObjectId(parentId),
            })
            .sort({ createdAt: 1 })
            .populate("userId", "userName profilePicturePath");
    }

    async findRepliesByParentIds(parentIds: Types.ObjectId[]): Promise<CommentDocument[]> {
        if (parentIds.length === 0) return [];
        return await this.model
            .find({
                parentId: { $in: parentIds },
            })
            .sort({ createdAt: 1 })
            .populate("userId", "userName profilePicturePath");
    }

    async findReplyIdsByParentIds(parentIds: Types.ObjectId[]): Promise<Types.ObjectId[]> {
        if (parentIds.length === 0) return [];
        const docs = await this.model
            .find({ parentId: { $in: parentIds } })
            .select("_id")
            .lean();
        return docs.map((doc) => doc._id as Types.ObjectId);
    }

    async deleteManyByIds(commentIds: Types.ObjectId[]): Promise<DeleteResult> {
        if (commentIds.length === 0) {
            return { acknowledged: true, deletedCount: 0 };
        }
        return await this.deleteMany({ _id: { $in: commentIds } });
    }
}

export default new CommentRepository();
