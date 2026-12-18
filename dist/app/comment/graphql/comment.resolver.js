"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCommentResolver = exports.updateCommentResolver = exports.createCommentResolver = exports.commentResolver = exports.postCommentsResolver = void 0;
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const graphql_context_1 = require("../../../graphql/graphql.context");
const errors_1 = require("../../post/errors");
const mongoose_1 = require("mongoose");
const commentService = container_1.default.resolve(tokens_1.TOKENS.CommentService);
const commentRepository = container_1.default.resolve(tokens_1.TOKENS.CommentRepository);
const postRepository = container_1.default.resolve(tokens_1.TOKENS.PostRepository);
const postCommentsResolver = async (_parent, args, context) => {
    try {
        (0, graphql_context_1.requireGraphQLAuth)(context);
        const validPostId = (0, validation_1.assertValidObjectId)(args.postId, "postId");
        const post = await postRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validPostId) });
        if (!post)
            throw errors_1.postNotFound;
        return await commentRepository.findMainCommentsByPost(validPostId);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.postCommentsResolver = postCommentsResolver;
const commentResolver = async (_parent, args, context) => {
    try {
        (0, graphql_context_1.requireGraphQLAuth)(context);
        return await commentService.getSingleComment(args.id);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.commentResolver = commentResolver;
const createCommentResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const comment = await commentService.createComment(args.input.postId, { content: args.input.content, parentId: args.input.parentId ?? null }, userId);
        return {
            success: true,
            message: "Comment created successfully",
            data: comment,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.createCommentResolver = createCommentResolver;
const updateCommentResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const comment = await commentService.updateComment(args.id, args.input, userId);
        return {
            success: true,
            message: "Comment updated successfully",
            data: comment,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.updateCommentResolver = updateCommentResolver;
const deleteCommentResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const { deletedCount } = await commentService.deleteComment(args.id, userId);
        return {
            success: true,
            message: "Comment deleted successfully",
            deletedCount,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.deleteCommentResolver = deleteCommentResolver;
