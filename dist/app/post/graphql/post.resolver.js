"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePostResolver = exports.updatePostResolver = exports.createPostResolver = exports.feedResolver = exports.myPostsResolver = exports.postResolver = exports.postService = void 0;
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const graphql_context_1 = require("../../../graphql/graphql.context");
exports.postService = container_1.default.resolve(tokens_1.TOKENS.PostService);
const postResolver = async (_parent, args, context) => {
    try {
        (0, graphql_context_1.requireGraphQLAuth)(context);
        const postId = (0, validation_1.assertValidObjectId)(args.id, "post id");
        return await exports.postService.getSinglePost(postId);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.postResolver = postResolver;
const myPostsResolver = async (_parent, _args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        return await exports.postService.getAllMyPosts(validUserId);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.myPostsResolver = myPostsResolver;
const feedResolver = async (_parent, args, context) => {
    try {
        (0, graphql_context_1.requireGraphQLAuth)(context);
        const page = args.input?.page ?? 1;
        const limit = args.input?.limit ?? 10;
        return await exports.postService.getFeed(page, limit);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.feedResolver = feedResolver;
const createPostResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const post = await exports.postService.createPost(args.input, userId);
        return {
            message: "Post created successfully",
            success: true,
            data: post,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.createPostResolver = createPostResolver;
const updatePostResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const post = await exports.postService.updatePost(args.id, args.input, userId);
        return {
            message: "Post updated successfully",
            success: true,
            data: post,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.updatePostResolver = updatePostResolver;
const deletePostResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        await exports.postService.deletePost(args.id, userId);
        return {
            success: true,
            message: "Post deleted successfully",
            deletedCount: 1,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.deletePostResolver = deletePostResolver;
