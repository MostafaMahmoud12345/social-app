import { createHandler } from "graphql-http/lib/use/express";
import {
    GraphQLID,
    GraphQLList,
    GraphQLNonNull,
    GraphQLObjectType,
    GraphQLSchema,
} from "graphql/type";
import { buildGraphQLContext, toGraphQLError } from "./graphql.context";
import { DeleteResponseType } from "./graphql.types";
import {
    GroupMessageHistoryInputType,
    GroupType,
    MessageHistoryInputType,
    MessageType,
    UpdateProfileInputType,
    UserResponseType,
    userType,
} from "../app/user/graphql/user.type";
import {
    groupMessageHistoryResolver,
    meResolver,
    messageHistoryResolver,
    myGroupsResolver,
    updateProfileResolver,
    userResolver,
} from "../app/user/graphql/user.resolver";
import {
    CreatePostInputType,
    FeedInputType,
    FeedResponseType,
    PostResponseType,
    PostType,
    UpdatePostInputType,
} from "../app/post/graphql/post.type";
import {
    createPostResolver,
    deletePostResolver,
    feedResolver,
    myPostsResolver,
    postResolver,
    updatePostResolver,
} from "../app/post/graphql/post.resolver";
import {
    CommentResponseType,
    CommentType,
    CreateCommentInputType,
    UpdateCommentInputType,
} from "../app/comment/graphql/comment.type";
import {
    commentResolver,
    createCommentResolver,
    deleteCommentResolver,
    postCommentsResolver,
    updateCommentResolver,
} from "../app/comment/graphql/comment.resolver";
import {
    MarkAllSeenResponseType,
    NotificationListResponseType,
    NotificationResponseType,
} from "../app/notification/graphql/notification.type";
import {
    deleteNotificationResolver,
    markAllNotificationsSeenResolver,
    markNotificationSeenResolver,
    notificationsResolver,
} from "../app/notification/graphql/notification.resolver";

const query = new GraphQLObjectType({
    name: "RootQuery",
    description:
        "All protected queries require `Authorization: Bearer <JWT>`. Errors return GraphQL errors with extensions.code (UNAUTHENTICATED, BAD_USER_INPUT, FORBIDDEN, NOT_FOUND, CONFLICT, INTERNAL_SERVER_ERROR).",
    fields: {
        me: {
            type: userType,
            description: "Auth required. Returns the authenticated user's profile.",
            resolve: meResolver,
        },
        user: {
            type: userType,
            description: "Auth required. Returns a user profile by ID respecting privacy and block rules.",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
            },
            resolve: userResolver,
        },
        myGroups: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(GroupType))),
            description: "Auth required. Returns groups the authenticated user belongs to.",
            resolve: myGroupsResolver,
        },
        messageHistory: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(MessageType))),
            description: "Auth required. Loads persisted direct chat history between the caller and friendId.",
            args: {
                input: { type: new GraphQLNonNull(MessageHistoryInputType) },
            },
            resolve: messageHistoryResolver,
        },
        groupMessageHistory: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(MessageType))),
            description: "Auth required (group member only). Loads persisted chat history for a group.",
            args: {
                input: { type: new GraphQLNonNull(GroupMessageHistoryInputType) },
            },
            resolve: groupMessageHistoryResolver,
        },
        post: {
            type: PostType,
            description: "Auth required. Returns a single post by ID.",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
            },
            resolve: postResolver,
        },
        myPosts: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PostType))),
            description: "Auth required. Returns posts created by the authenticated user.",
            resolve: myPostsResolver,
        },
        feed: {
            type: FeedResponseType,
            description: "Auth required. Returns paginated feed posts sorted newest first.",
            args: {
                input: { type: FeedInputType },
            },
            resolve: feedResolver,
        },
        postComments: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(CommentType))),
            description: "Auth required. Fetches main comments (parentId IS NULL); replies resolve recursively.",
            args: {
                postId: { type: new GraphQLNonNull(GraphQLID) },
            },
            resolve: postCommentsResolver,
        },
        comment: {
            type: CommentType,
            description: "Auth required. Fetches a single comment or reply by ID.",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
            },
            resolve: commentResolver,
        },
        notifications: {
            type: NotificationListResponseType,
            description: "Auth required. Returns user notifications and count where isSeen = false.",
            resolve: notificationsResolver,
        },
    },
});

const mutation = new GraphQLObjectType({
    name: "RootMutation",
    description:
        "All mutations require `Authorization: Bearer <JWT>`. Validation, auth, and ownership errors return GraphQL errors with extensions.code.",
    fields: {
        updateProfile: {
            type: UserResponseType,
            description: "Auth required. Updates the authenticated user's profile fields.",
            args: {
                input: { type: new GraphQLNonNull(UpdateProfileInputType) },
            },
            resolve: updateProfileResolver,
        },
        createPost: {
            type: PostResponseType,
            description: "Auth required. Creates a new post.",
            args: {
                input: { type: new GraphQLNonNull(CreatePostInputType) },
            },
            resolve: createPostResolver,
        },
        updatePost: {
            type: PostResponseType,
            description: "Auth required (owner only). Updates an existing post.",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
                input: { type: new GraphQLNonNull(UpdatePostInputType) },
            },
            resolve: updatePostResolver,
        },
        deletePost: {
            type: DeleteResponseType,
            description: "Auth required (owner only). Deletes a post.",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
            },
            resolve: deletePostResolver,
        },
        createComment: {
            type: CommentResponseType,
            description: "Auth required. Creates a comment or reply (optional parentId) and auto-triggers a notification.",
            args: {
                input: { type: new GraphQLNonNull(CreateCommentInputType) },
            },
            resolve: createCommentResolver,
        },
        updateComment: {
            type: CommentResponseType,
            description: "Auth required (comment owner only). Edits comment or reply content.",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
                input: { type: new GraphQLNonNull(UpdateCommentInputType) },
            },
            resolve: updateCommentResolver,
        },
        deleteComment: {
            type: DeleteResponseType,
            description: "Auth required (comment or post owner only). Cascade deletes replies and related notifications.",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
            },
            resolve: deleteCommentResolver,
        },
        markNotificationSeen: {
            type: NotificationResponseType,
            description: "Auth required (recipient only). Marks a single notification as seen (isSeen = true).",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
            },
            resolve: markNotificationSeenResolver,
        },
        markAllNotificationsSeen: {
            type: MarkAllSeenResponseType,
            description: "Auth required. Marks all unseen notifications for the caller as seen.",
            resolve: markAllNotificationsSeenResolver,
        },
        deleteNotification: {
            type: DeleteResponseType,
            description: "Auth required (recipient only). Deletes a single notification.",
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
            },
            resolve: deleteNotificationResolver,
        },
    },
});

export const schema = new GraphQLSchema({
    query,
    mutation,
});

export const GQLHandler = createHandler({
    schema,
    context: (req) => ({ ...buildGraphQLContext(req.headers) }),
    formatError: (err) => toGraphQLError(err),
});
