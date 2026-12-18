"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQLHandler = exports.schema = void 0;
const express_1 = require("graphql-http/lib/use/express");
const type_1 = require("graphql/type");
const graphql_context_1 = require("./graphql.context");
const graphql_types_1 = require("./graphql.types");
const user_type_1 = require("../app/user/graphql/user.type");
const user_resolver_1 = require("../app/user/graphql/user.resolver");
const post_type_1 = require("../app/post/graphql/post.type");
const post_resolver_1 = require("../app/post/graphql/post.resolver");
const comment_type_1 = require("../app/comment/graphql/comment.type");
const comment_resolver_1 = require("../app/comment/graphql/comment.resolver");
const notification_type_1 = require("../app/notification/graphql/notification.type");
const notification_resolver_1 = require("../app/notification/graphql/notification.resolver");
const query = new type_1.GraphQLObjectType({
    name: "RootQuery",
    description: "All protected queries require `Authorization: Bearer <JWT>`. Errors return GraphQL errors with extensions.code (UNAUTHENTICATED, BAD_USER_INPUT, FORBIDDEN, NOT_FOUND, CONFLICT, INTERNAL_SERVER_ERROR).",
    fields: {
        me: {
            type: user_type_1.userType,
            description: "Auth required. Returns the authenticated user's profile.",
            resolve: user_resolver_1.meResolver,
        },
        user: {
            type: user_type_1.userType,
            description: "Auth required. Returns a user profile by ID respecting privacy and block rules.",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
            },
            resolve: user_resolver_1.userResolver,
        },
        myGroups: {
            type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(user_type_1.GroupType))),
            description: "Auth required. Returns groups the authenticated user belongs to.",
            resolve: user_resolver_1.myGroupsResolver,
        },
        messageHistory: {
            type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(user_type_1.MessageType))),
            description: "Auth required. Loads persisted direct chat history between the caller and friendId.",
            args: {
                input: { type: new type_1.GraphQLNonNull(user_type_1.MessageHistoryInputType) },
            },
            resolve: user_resolver_1.messageHistoryResolver,
        },
        groupMessageHistory: {
            type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(user_type_1.MessageType))),
            description: "Auth required (group member only). Loads persisted chat history for a group.",
            args: {
                input: { type: new type_1.GraphQLNonNull(user_type_1.GroupMessageHistoryInputType) },
            },
            resolve: user_resolver_1.groupMessageHistoryResolver,
        },
        post: {
            type: post_type_1.PostType,
            description: "Auth required. Returns a single post by ID.",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
            },
            resolve: post_resolver_1.postResolver,
        },
        myPosts: {
            type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(post_type_1.PostType))),
            description: "Auth required. Returns posts created by the authenticated user.",
            resolve: post_resolver_1.myPostsResolver,
        },
        feed: {
            type: post_type_1.FeedResponseType,
            description: "Auth required. Returns paginated feed posts sorted newest first.",
            args: {
                input: { type: post_type_1.FeedInputType },
            },
            resolve: post_resolver_1.feedResolver,
        },
        postComments: {
            type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(comment_type_1.CommentType))),
            description: "Auth required. Fetches main comments (parentId IS NULL); replies resolve recursively.",
            args: {
                postId: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
            },
            resolve: comment_resolver_1.postCommentsResolver,
        },
        comment: {
            type: comment_type_1.CommentType,
            description: "Auth required. Fetches a single comment or reply by ID.",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
            },
            resolve: comment_resolver_1.commentResolver,
        },
        notifications: {
            type: notification_type_1.NotificationListResponseType,
            description: "Auth required. Returns user notifications and count where isSeen = false.",
            resolve: notification_resolver_1.notificationsResolver,
        },
    },
});
const mutation = new type_1.GraphQLObjectType({
    name: "RootMutation",
    description: "All mutations require `Authorization: Bearer <JWT>`. Validation, auth, and ownership errors return GraphQL errors with extensions.code.",
    fields: {
        updateProfile: {
            type: user_type_1.UserResponseType,
            description: "Auth required. Updates the authenticated user's profile fields.",
            args: {
                input: { type: new type_1.GraphQLNonNull(user_type_1.UpdateProfileInputType) },
            },
            resolve: user_resolver_1.updateProfileResolver,
        },
        createPost: {
            type: post_type_1.PostResponseType,
            description: "Auth required. Creates a new post.",
            args: {
                input: { type: new type_1.GraphQLNonNull(post_type_1.CreatePostInputType) },
            },
            resolve: post_resolver_1.createPostResolver,
        },
        updatePost: {
            type: post_type_1.PostResponseType,
            description: "Auth required (owner only). Updates an existing post.",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
                input: { type: new type_1.GraphQLNonNull(post_type_1.UpdatePostInputType) },
            },
            resolve: post_resolver_1.updatePostResolver,
        },
        deletePost: {
            type: graphql_types_1.DeleteResponseType,
            description: "Auth required (owner only). Deletes a post.",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
            },
            resolve: post_resolver_1.deletePostResolver,
        },
        createComment: {
            type: comment_type_1.CommentResponseType,
            description: "Auth required. Creates a comment or reply (optional parentId) and auto-triggers a notification.",
            args: {
                input: { type: new type_1.GraphQLNonNull(comment_type_1.CreateCommentInputType) },
            },
            resolve: comment_resolver_1.createCommentResolver,
        },
        updateComment: {
            type: comment_type_1.CommentResponseType,
            description: "Auth required (comment owner only). Edits comment or reply content.",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
                input: { type: new type_1.GraphQLNonNull(comment_type_1.UpdateCommentInputType) },
            },
            resolve: comment_resolver_1.updateCommentResolver,
        },
        deleteComment: {
            type: graphql_types_1.DeleteResponseType,
            description: "Auth required (comment or post owner only). Cascade deletes replies and related notifications.",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
            },
            resolve: comment_resolver_1.deleteCommentResolver,
        },
        markNotificationSeen: {
            type: notification_type_1.NotificationResponseType,
            description: "Auth required (recipient only). Marks a single notification as seen (isSeen = true).",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
            },
            resolve: notification_resolver_1.markNotificationSeenResolver,
        },
        markAllNotificationsSeen: {
            type: notification_type_1.MarkAllSeenResponseType,
            description: "Auth required. Marks all unseen notifications for the caller as seen.",
            resolve: notification_resolver_1.markAllNotificationsSeenResolver,
        },
        deleteNotification: {
            type: graphql_types_1.DeleteResponseType,
            description: "Auth required (recipient only). Deletes a single notification.",
            args: {
                id: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
            },
            resolve: notification_resolver_1.deleteNotificationResolver,
        },
    },
});
exports.schema = new type_1.GraphQLSchema({
    query,
    mutation,
});
exports.GQLHandler = (0, express_1.createHandler)({
    schema: exports.schema,
    context: (req) => ({ ...(0, graphql_context_1.buildGraphQLContext)(req.headers) }),
    formatError: (err) => (0, graphql_context_1.toGraphQLError)(err),
});
