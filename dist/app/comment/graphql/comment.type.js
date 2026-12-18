"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentResponseType = exports.UpdateCommentInputType = exports.CreateCommentInputType = exports.CommentType = void 0;
const type_1 = require("graphql/type");
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const graphql_types_1 = require("../../../graphql/graphql.types");
const user_type_1 = require("../../user/graphql/user.type");
const userRepository = container_1.default.resolve(tokens_1.TOKENS.UserRepository);
const commentRepository = container_1.default.resolve(tokens_1.TOKENS.CommentRepository);
exports.CommentType = new type_1.GraphQLObjectType({
    name: "Comment",
    description: "Comment or nested reply entity (parentId is null for main comments).",
    fields: () => ({
        id: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent._id ?? parent.id),
        },
        content: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
        postId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.postId),
        },
        parentId: {
            type: type_1.GraphQLID,
            resolve: (parent) => (parent.parentId ? (0, validation_1.resolveIdString)(parent.parentId) : null),
        },
        userId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.userId),
        },
        user: {
            type: user_type_1.userType,
            description: "Author of the comment or reply.",
            resolve: async (parent) => {
                if (!parent.userId)
                    return null;
                if (typeof parent.userId === "object" && "userName" in parent.userId) {
                    return parent.userId;
                }
                const authorId = (0, validation_1.resolveIdString)(parent.userId);
                return (0, validation_1.isValidObjectId)(authorId) ? await userRepository.findByIdSafe(authorId) : null;
            },
        },
        replies: {
            type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(exports.CommentType))),
            description: "Nested replies where parentId equals this comment's id.",
            resolve: async (parent) => {
                if (Array.isArray(parent.replies))
                    return parent.replies;
                const commentId = (0, validation_1.resolveIdString)(parent._id ?? parent.id);
                if (!(0, validation_1.isValidObjectId)(commentId))
                    return [];
                return await commentRepository.findRepliesByParent(commentId);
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
exports.CreateCommentInputType = new type_1.GraphQLInputObjectType({
    name: "CreateCommentInput",
    description: "Input payload for creating a main comment or nested reply (optional parentId).",
    fields: {
        postId: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
        content: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
        parentId: { type: type_1.GraphQLID },
    },
});
exports.UpdateCommentInputType = new type_1.GraphQLInputObjectType({
    name: "UpdateCommentInput",
    description: "Input payload for editing comment content (owner only).",
    fields: {
        content: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
    },
});
exports.CommentResponseType = new type_1.GraphQLObjectType({
    name: "CommentResponse",
    description: "Response wrapper containing a single comment or reply.",
    fields: {
        success: { type: type_1.GraphQLBoolean },
        message: { type: type_1.GraphQLString },
        data: { type: exports.CommentType },
    },
});
