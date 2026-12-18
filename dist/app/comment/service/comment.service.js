"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentService = void 0;
const tsyringe_1 = require("tsyringe");
const mongoose_1 = require("mongoose");
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const comment_repository_1 = require("../repository/comment.repository");
const post_repository_1 = require("../../post/repository/post.repository");
const notification_service_1 = require("../../notification/service/notification.service");
const notification_interface_1 = require("../../notification/interface/notification.interface");
const errors_1 = require("../errors");
const errors_2 = require("../../post/errors");
let CommentService = class CommentService {
    commentRepository;
    postRepository;
    notificationService;
    constructor(commentRepository, postRepository, notificationService) {
        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
        this.notificationService = notificationService;
    }
    toTreeNode(comment) {
        const obj = comment.toObject();
        return {
            _id: obj._id,
            content: obj.content,
            userId: obj.userId,
            postId: obj.postId,
            parentId: obj.parentId ?? null,
            createdAt: obj.createdAt,
            updatedAt: obj.updatedAt,
            replies: [],
        };
    }
    async collectCommentAndDescendantIds(rootId) {
        const collected = [rootId];
        const visited = new Set([rootId.toString()]);
        let frontier = [rootId];
        while (frontier.length > 0) {
            const childIds = await this.commentRepository.findReplyIdsByParentIds(frontier);
            const nextFrontier = [];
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
    createComment = async (postId, dto, userId) => {
        const validPostId = (0, validation_1.assertValidObjectId)(postId, "postId");
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const content = (0, validation_1.assertNonEmptyString)(dto?.content, "content", { minLength: 1, maxLength: 300 });
        const post = await this.postRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validPostId) });
        if (!post)
            throw errors_2.postNotFound;
        let parentObjectId = null;
        let recipientId = post.userId.toString();
        let notificationType = notification_interface_1.NotificationType.COMMENT;
        if (dto.parentId !== undefined && dto.parentId !== null && dto.parentId !== "") {
            const validParentId = (0, validation_1.assertValidObjectId)(dto.parentId, "parentId");
            const parentComment = await this.commentRepository.getOne({
                _id: new mongoose_1.Types.ObjectId(validParentId),
            });
            if (!parentComment)
                throw errors_1.parentCommentNotFound;
            if (parentComment.postId.toString() !== validPostId)
                throw errors_1.invalidParentComment;
            parentObjectId = parentComment._id;
            recipientId = parentComment.userId.toString();
            notificationType = notification_interface_1.NotificationType.REPLY;
        }
        const comment = await this.commentRepository.create({
            content,
            userId: new mongoose_1.Types.ObjectId(validUserId),
            postId: new mongoose_1.Types.ObjectId(validPostId),
            parentId: parentObjectId,
        });
        await this.postRepository.update({ _id: new mongoose_1.Types.ObjectId(validPostId) }, { $inc: { commentCount: 1 } });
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
    getPostComments = async (postId) => {
        const validPostId = (0, validation_1.assertValidObjectId)(postId, "postId");
        const post = await this.postRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validPostId) });
        if (!post)
            throw errors_2.postNotFound;
        const mainComments = await this.commentRepository.findMainCommentsByPost(validPostId);
        if (mainComments.length === 0)
            return [];
        const nodeMap = new Map();
        const roots = mainComments.map((comment) => {
            const node = this.toTreeNode(comment);
            nodeMap.set(node._id.toString(), node);
            return node;
        });
        let currentParentIds = roots.map((node) => node._id);
        while (currentParentIds.length > 0) {
            const replies = await this.commentRepository.findRepliesByParentIds(currentParentIds);
            const nextParentIds = [];
            for (const reply of replies) {
                const replyNode = this.toTreeNode(reply);
                const replyKey = replyNode._id.toString();
                if (nodeMap.has(replyKey))
                    continue;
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
    getReplies = async (commentId) => {
        const validCommentId = (0, validation_1.assertValidObjectId)(commentId, "commentId");
        const comment = await this.commentRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validCommentId) });
        if (!comment)
            throw errors_1.commentNotFound;
        return await this.commentRepository.findRepliesByParent(validCommentId);
    };
    getSingleComment = async (commentId) => {
        const validCommentId = (0, validation_1.assertValidObjectId)(commentId, "commentId");
        const comment = await this.commentRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validCommentId) });
        if (!comment)
            throw errors_1.commentNotFound;
        return comment;
    };
    updateComment = async (commentId, dto, userId) => {
        const validCommentId = (0, validation_1.assertValidObjectId)(commentId, "commentId");
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const content = (0, validation_1.assertNonEmptyString)(dto?.content, "content", { minLength: 1, maxLength: 300 });
        const comment = await this.commentRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validCommentId) });
        if (!comment)
            throw errors_1.commentNotFound;
        if (comment.userId.toString() !== validUserId)
            throw errors_1.notCommentOwner;
        return await this.commentRepository.update({ _id: new mongoose_1.Types.ObjectId(validCommentId) }, { content }, { new: true });
    };
    deleteComment = async (commentId, userId) => {
        const validCommentId = (0, validation_1.assertValidObjectId)(commentId, "commentId");
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const comment = await this.commentRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validCommentId) });
        if (!comment)
            throw errors_1.commentNotFound;
        const post = await this.postRepository.getOne({ _id: comment.postId });
        const isCommentOwner = comment.userId.toString() === validUserId;
        const isPostOwner = post?.userId.toString() === validUserId;
        if (!isCommentOwner && !isPostOwner)
            throw errors_1.notCommentOwner;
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
};
exports.CommentService = CommentService;
exports.CommentService = CommentService = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.CommentRepository)),
    __param(1, (0, tsyringe_1.inject)(tokens_1.TOKENS.PostRepository)),
    __param(2, (0, tsyringe_1.inject)(tokens_1.TOKENS.NotificationService)),
    __metadata("design:paramtypes", [comment_repository_1.CommentRepository, post_repository_1.PostRepository, notification_service_1.NotificationService])
], CommentService);
