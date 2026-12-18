import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { TOKENS } from "../../../lib/di/tokens";
import { assertNonEmptyString, assertValidObjectId } from "../../../lib/utils/validation";
import { CommentRepository } from "../repository/comment.repository";
import { PostRepository } from "../../post/repository/post.repository";
import { NotificationService } from "../../notification/service/notification.service";
import { NotificationType } from "../../notification/interface/notification.interface";
import { CreateCommentDto, ICommentTreeNode, UpdateCommentDto } from "../dto/comment.dto";
import { CommentDocument } from "../model/comment.model";
import {
    commentNotFound,
    invalidParentComment,
    notCommentOwner,
    parentCommentNotFound,
} from "../errors";
import { postNotFound } from "../../post/errors";

@injectable()
export class CommentService {
    constructor(
        @inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService
    ) {}

    private toTreeNode(comment: CommentDocument): ICommentTreeNode {
        const obj = comment.toObject();
        return {
            _id: obj._id as Types.ObjectId,
            content: obj.content,
            userId: obj.userId,
            postId: obj.postId,
            parentId: obj.parentId ?? null,
            createdAt: obj.createdAt,
            updatedAt: obj.updatedAt,
            replies: [],
        };
    }

    private async collectCommentAndDescendantIds(rootId: Types.ObjectId): Promise<Types.ObjectId[]> {
        const collected: Types.ObjectId[] = [rootId];
        const visited = new Set<string>([rootId.toString()]);
        let frontier: Types.ObjectId[] = [rootId];

        while (frontier.length > 0) {
            const childIds = await this.commentRepository.findReplyIdsByParentIds(frontier);
            const nextFrontier: Types.ObjectId[] = [];
            for (const id of childIds) {
                const key = id.toString();
                if (!visited.has(key)) {
                    visited.add(key);
                    collected.push(id);
                    nextFrontier.push(id);
                }
            }
            frontier = nextFrontier;
        }

        return collected;
    }

    createComment = async (postId: string, dto: CreateCommentDto, userId: string): Promise<CommentDocument> => {
        const validPostId = assertValidObjectId(postId, "postId");
        const validUserId = assertValidObjectId(userId, "userId");
        const content = assertNonEmptyString(dto?.content, "content", { minLength: 1, maxLength: 300 });

        const post = await this.postRepository.getOne({ _id: new Types.ObjectId(validPostId) });
        if (!post) throw postNotFound;

        let parentObjectId: Types.ObjectId | null = null;
        let recipientId = post.userId.toString();
        let notificationType = NotificationType.COMMENT;

        if (dto.parentId !== undefined && dto.parentId !== null && dto.parentId !== "") {
            const validParentId = assertValidObjectId(dto.parentId, "parentId");
            const parentComment = await this.commentRepository.getOne({
                _id: new Types.ObjectId(validParentId),
            });
            if (!parentComment) throw parentCommentNotFound;
            if (parentComment.postId.toString() !== validPostId) throw invalidParentComment;

            parentObjectId = parentComment._id;
            recipientId = parentComment.userId.toString();
            notificationType = NotificationType.REPLY;
        }

        const comment = await this.commentRepository.create({
            content,
            userId: new Types.ObjectId(validUserId),
            postId: new Types.ObjectId(validPostId),
            parentId: parentObjectId,
        });

        await this.postRepository.update(
            { _id: new Types.ObjectId(validPostId) },
            { $inc: { commentCount: 1 } }
        );

        if (validUserId !== recipientId) {
            await this.notificationService.createNotification({
                senderId: validUserId,
                recipientId,
                postId: validPostId,
                commentId: comment._id.toString(),
                type: notificationType,
            });
        }

        return comment;
    };

    getPostComments = async (postId: string): Promise<ICommentTreeNode[]> => {
        const validPostId = assertValidObjectId(postId, "postId");
        const post = await this.postRepository.getOne({ _id: new Types.ObjectId(validPostId) });
        if (!post) throw postNotFound;

        const mainComments = await this.commentRepository.findMainCommentsByPost(validPostId);
        if (mainComments.length === 0) return [];

        const nodeMap = new Map<string, ICommentTreeNode>();
        const roots: ICommentTreeNode[] = mainComments.map((comment) => {
            const node = this.toTreeNode(comment);
            nodeMap.set(node._id.toString(), node);
            return node;
        });

        let currentParentIds = roots.map((node) => node._id);
        while (currentParentIds.length > 0) {
            const replies = await this.commentRepository.findRepliesByParentIds(currentParentIds);
            const nextParentIds: Types.ObjectId[] = [];

            for (const reply of replies) {
                const replyNode = this.toTreeNode(reply);
                const replyKey = replyNode._id.toString();
                if (nodeMap.has(replyKey)) continue;

                nodeMap.set(replyKey, replyNode);
                const parentKey = replyNode.parentId?.toString();
                if (parentKey) {
                    nodeMap.get(parentKey)?.replies.push(replyNode);
                }
                nextParentIds.push(replyNode._id);
            }

            currentParentIds = nextParentIds;
        }

        return roots;
    };

    getReplies = async (commentId: string): Promise<CommentDocument[]> => {
        const validCommentId = assertValidObjectId(commentId, "commentId");
        const comment = await this.commentRepository.getOne({ _id: new Types.ObjectId(validCommentId) });
        if (!comment) throw commentNotFound;

        return await this.commentRepository.findRepliesByParent(validCommentId);
    };

    getSingleComment = async (commentId: string): Promise<CommentDocument> => {
        const validCommentId = assertValidObjectId(commentId, "commentId");
        const comment = await this.commentRepository.getOne({ _id: new Types.ObjectId(validCommentId) });
        if (!comment) throw commentNotFound;
        return comment;
    };

    updateComment = async (
        commentId: string,
        dto: UpdateCommentDto,
        userId: string
    ): Promise<CommentDocument | null> => {
        const validCommentId = assertValidObjectId(commentId, "commentId");
        const validUserId = assertValidObjectId(userId, "userId");
        const content = assertNonEmptyString(dto?.content, "content", { minLength: 1, maxLength: 300 });

        const comment = await this.commentRepository.getOne({ _id: new Types.ObjectId(validCommentId) });
        if (!comment) throw commentNotFound;

        if (comment.userId.toString() !== validUserId) throw notCommentOwner;

        return await this.commentRepository.update(
            { _id: new Types.ObjectId(validCommentId) },
            { content },
            { new: true }
        );
    };

    deleteComment = async (commentId: string, userId: string): Promise<{ deletedCount: number }> => {
        const validCommentId = assertValidObjectId(commentId, "commentId");
        const validUserId = assertValidObjectId(userId, "userId");

        const comment = await this.commentRepository.getOne({ _id: new Types.ObjectId(validCommentId) });
        if (!comment) throw commentNotFound;

        const post = await this.postRepository.getOne({ _id: comment.postId });
        const isCommentOwner = comment.userId.toString() === validUserId;
        const isPostOwner = post?.userId.toString() === validUserId;

        if (!isCommentOwner && !isPostOwner) throw notCommentOwner;

        const idsToDelete = await this.collectCommentAndDescendantIds(comment._id);

        const deleteResult = await this.commentRepository.deleteManyByIds(idsToDelete);
        await this.notificationService.deleteByCommentIds(idsToDelete);

        const deletedCount = deleteResult.deletedCount ?? idsToDelete.length;
        if (post) {
            const nextCount = Math.max(0, (post.commentCount ?? 0) - deletedCount);
            await this.postRepository.update({ _id: post._id }, { commentCount: nextCount });
        }

        return { deletedCount };
    };
}
