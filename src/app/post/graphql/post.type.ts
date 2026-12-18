import {
    GraphQLBoolean,
    GraphQLID,
    GraphQLInputObjectType,
    GraphQLInt,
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
import { CommentRepository } from "../../comment/repository/comment.repository";
import { UserSource, userType } from "../../user/graphql/user.type";
import { CommentType } from "../../comment/graphql/comment.type";

const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);
const commentRepository = container.resolve<CommentRepository>(TOKENS.CommentRepository);

export interface PostSource {
    _id?: unknown;
    id?: unknown;
    content?: string;
    allowComment?: boolean;
    commentCount?: number;
    reactionCount?: number;
    userId?: unknown;
    user?: UserSource;
    createdAt?: unknown;
    updatedAt?: unknown;
}

export const PostType: GraphQLObjectType<PostSource, GraphQLContext> = new GraphQLObjectType<
    PostSource,
    GraphQLContext
>({
    name: "Post",
    description: "Post entity with nested author and top-level comments.",
    fields: () => ({
        id: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent._id ?? parent.id),
        },
        content: { type: new GraphQLNonNull(GraphQLString) },
        allowComment: {
            type: GraphQLBoolean,
            resolve: (parent) => parent.allowComment ?? true,
        },
        commentCount: {
            type: GraphQLInt,
            resolve: (parent) => parent.commentCount ?? 0,
        },
        reactionCount: {
            type: GraphQLInt,
            resolve: (parent) => parent.reactionCount ?? 0,
        },
        userId: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent.userId),
        },
        user: {
            type: userType,
            description: "Author of the post.",
            resolve: async (parent) => {
                if (parent.user) return parent.user;
                const authorId = resolveIdString(parent.userId);
                return isValidObjectId(authorId) ? await userRepository.findByIdSafe(authorId) : null;
            },
        },
        comments: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(CommentType))),
            description: "Top-level comments (parentId IS NULL); each comment resolves its nested replies.",
            resolve: async (parent) => {
                const postId = resolveIdString(parent._id ?? parent.id);
                if (!isValidObjectId(postId)) return [];
                return await commentRepository.findMainCommentsByPost(postId);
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

export const CreatePostInputType = new GraphQLInputObjectType({
    name: "CreatePostInput",
    description: "Input payload for creating a new post.",
    fields: {
        content: { type: new GraphQLNonNull(GraphQLString) },
        allowComment: { type: GraphQLBoolean },
    },
});

export const UpdatePostInputType = new GraphQLInputObjectType({
    name: "UpdatePostInput",
    description: "Input payload for updating an existing post (owner only).",
    fields: {
        content: { type: GraphQLString },
        allowComment: { type: GraphQLBoolean },
    },
});

export const FeedInputType = new GraphQLInputObjectType({
    name: "FeedInput",
    description: "Pagination input for querying the posts feed.",
    fields: {
        page: { type: GraphQLInt, defaultValue: 1 },
        limit: { type: GraphQLInt, defaultValue: 10 },
    },
});

export const PostResponseType = new GraphQLObjectType({
    name: "PostResponse",
    description: "Response wrapper containing a single post.",
    fields: {
        message: { type: GraphQLString },
        success: { type: GraphQLBoolean },
        data: { type: PostType },
    },
});

export const FeedResponseType = new GraphQLObjectType({
    name: "FeedResponse",
    description: "Paginated list of posts for the social feed.",
    fields: {
        posts: { type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PostType))) },
        total: { type: new GraphQLNonNull(GraphQLInt) },
        page: { type: new GraphQLNonNull(GraphQLInt) },
        limit: { type: new GraphQLNonNull(GraphQLInt) },
    },
});
