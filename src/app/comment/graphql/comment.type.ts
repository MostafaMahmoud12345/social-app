import {
    GraphQLBoolean,
    GraphQLID,
    GraphQLInputObjectType,
    GraphQLList,
    GraphQLNonNull,
    GraphQLObjectType,
    GraphQLString,
} from "graphql/type";
import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { isValidObjectId, resolveIdString } from "../../../lib/utils/validation";
import { GraphQLContext } from "../../../graphql/graphql.context";
import { formatIsoDate } from "../../../graphql/graphql.types";
import { UserRepository } from "../../user/repository/user.repository";
import { UserSource, userType } from "../../user/graphql/user.type";
import { CommentRepository } from "../repository/comment.repository";

const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);
const commentRepository = container.resolve<CommentRepository>(TOKENS.CommentRepository);

export interface CommentSource {
    _id?: unknown;
    id?: unknown;
    content?: string;
    postId?: unknown;
    parentId?: unknown;
    userId?: unknown;
    replies?: CommentSource[];
    createdAt?: unknown;
    updatedAt?: unknown;
}

export const CommentType: GraphQLObjectType<CommentSource, GraphQLContext> = new GraphQLObjectType<
    CommentSource,
    GraphQLContext
>({
    name: "Comment",
    description: "Comment or nested reply entity (parentId is null for main comments).",
    fields: () => ({
        id: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent._id ?? parent.id),
        },
        content: { type: new GraphQLNonNull(GraphQLString) },
        postId: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent.postId),
        },
        parentId: {
            type: GraphQLID,
            resolve: (parent) => (parent.parentId ? resolveIdString(parent.parentId) : null),
        },
        userId: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent.userId),
        },
        user: {
            type: userType,
            description: "Author of the comment or reply.",
            resolve: async (parent) => {
                if (!parent.userId) return null;
                if (typeof parent.userId === "object" && "userName" in (parent.userId as object)) {
                    return parent.userId as UserSource;
                }
                const authorId = resolveIdString(parent.userId);
                return isValidObjectId(authorId) ? await userRepository.findByIdSafe(authorId) : null;
            },
        },
        replies: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(CommentType))),
            description: "Nested replies where parentId equals this comment's id.",
            resolve: async (parent) => {
                if (Array.isArray(parent.replies)) return parent.replies;
                const commentId = resolveIdString(parent._id ?? parent.id);
                if (!isValidObjectId(commentId)) return [];
                return await commentRepository.findRepliesByParent(commentId);
            },
        },
        createdAt: {
            type: GraphQLString,
            resolve: (parent) => formatIsoDate(parent.createdAt),
        },
        updatedAt: {
            type: GraphQLString,
            resolve: (parent) => formatIsoDate(parent.updatedAt),
        },
    }),
});

export const CreateCommentInputType = new GraphQLInputObjectType({
    name: "CreateCommentInput",
    description: "Input payload for creating a main comment or nested reply (optional parentId).",
    fields: {
        postId: { type: new GraphQLNonNull(GraphQLID) },
        content: { type: new GraphQLNonNull(GraphQLString) },
        parentId: { type: GraphQLID },
    },
});

export const UpdateCommentInputType = new GraphQLInputObjectType({
    name: "UpdateCommentInput",
    description: "Input payload for editing comment content (owner only).",
    fields: {
        content: { type: new GraphQLNonNull(GraphQLString) },
    },
});

export const CommentResponseType = new GraphQLObjectType({
    name: "CommentResponse",
    description: "Response wrapper containing a single comment or reply.",
    fields: {
        success: { type: GraphQLBoolean },
        message: { type: GraphQLString },
        data: { type: CommentType },
    },
});
