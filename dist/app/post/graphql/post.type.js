"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedResponseType = exports.PostResponseType = exports.FeedInputType = exports.UpdatePostInputType = exports.CreatePostInputType = exports.PostType = void 0;
const type_1 = require("graphql/type");
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const graphql_types_1 = require("../../../graphql/graphql.types");
const user_type_1 = require("../../user/graphql/user.type");
const comment_type_1 = require("../../comment/graphql/comment.type");
const userRepository = container_1.default.resolve(tokens_1.TOKENS.UserRepository);
const commentRepository = container_1.default.resolve(tokens_1.TOKENS.CommentRepository);
exports.PostType = new type_1.GraphQLObjectType({
    name: "Post",
    description: "Post entity with nested author and top-level comments.",
    fields: () => ({
        id: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent._id ?? parent.id),
        },
        content: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
        allowComment: {
            type: type_1.GraphQLBoolean,
            resolve: (parent) => parent.allowComment ?? true,
        },
        commentCount: {
            type: type_1.GraphQLInt,
            resolve: (parent) => parent.commentCount ?? 0,
        },
        reactionCount: {
            type: type_1.GraphQLInt,
            resolve: (parent) => parent.reactionCount ?? 0,
        },
        userId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.userId),
        },
        user: {
            type: user_type_1.userType,
            description: "Author of the post.",
            resolve: async (parent) => {
                if (parent.user)
                    return parent.user;
                const authorId = (0, validation_1.resolveIdString)(parent.userId);
                return (0, validation_1.isValidObjectId)(authorId) ? await userRepository.findByIdSafe(authorId) : null;
            },
        },
        comments: {
            type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(comment_type_1.CommentType))),
            description: "Top-level comments (parentId IS NULL); each comment resolves its nested replies.",
            resolve: async (parent) => {
                const postId = (0, validation_1.resolveIdString)(parent._id ?? parent.id);
                if (!(0, validation_1.isValidObjectId)(postId))
                    return [];
                return await commentRepository.findMainCommentsByPost(postId);
            },
        },
        createdAt: {
            type: type_1.GraphQLString,
            resolve: (parent) => (0, graphql_types_1.formatIsoDate)(parent.createdAt),
        },
        updatedAt: {
            type: type_1.GraphQLString,
            resolve: (parent) => (0, graphql_types_1.formatIsoDate)(parent.updatedAt),
        },
    }),
});
exports.CreatePostInputType = new type_1.GraphQLInputObjectType({
    name: "CreatePostInput",
    description: "Input payload for creating a new post.",
    fields: {
        content: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
        allowComment: { type: type_1.GraphQLBoolean },
    },
});
exports.UpdatePostInputType = new type_1.GraphQLInputObjectType({
    name: "UpdatePostInput",
    description: "Input payload for updating an existing post (owner only).",
    fields: {
        content: { type: type_1.GraphQLString },
        allowComment: { type: type_1.GraphQLBoolean },
    },
});
exports.FeedInputType = new type_1.GraphQLInputObjectType({
    name: "FeedInput",
    description: "Pagination input for querying the posts feed.",
    fields: {
        page: { type: type_1.GraphQLInt, defaultValue: 1 },
        limit: { type: type_1.GraphQLInt, defaultValue: 10 },
    },
});
exports.PostResponseType = new type_1.GraphQLObjectType({
    name: "PostResponse",
    description: "Response wrapper containing a single post.",
    fields: {
        message: { type: type_1.GraphQLString },
        success: { type: type_1.GraphQLBoolean },
        data: { type: exports.PostType },
    },
});
exports.FeedResponseType = new type_1.GraphQLObjectType({
    name: "FeedResponse",
    description: "Paginated list of posts for the social feed.",
    fields: {
        posts: { type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(exports.PostType))) },
        total: { type: new type_1.GraphQLNonNull(type_1.GraphQLInt) },
        page: { type: new type_1.GraphQLNonNull(type_1.GraphQLInt) },
        limit: { type: new type_1.GraphQLNonNull(type_1.GraphQLInt) },
    },
});
