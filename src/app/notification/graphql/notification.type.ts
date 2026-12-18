import {
    GraphQLBoolean,
    GraphQLEnumType,
    GraphQLID,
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
import { UserSource, userType } from "../../user/graphql/user.type";
import { NotificationType as NotificationEventType } from "../interface/notification.interface";

const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);

export interface NotificationSource {
    _id?: unknown;
    id?: unknown;
    senderId?: unknown;
    recipientId?: unknown;
    postId?: unknown;
    commentId?: unknown;
    type?: NotificationEventType;
    message?: string;
    isSeen?: boolean;
    createdAt?: unknown;
    updatedAt?: unknown;
}

export const NotificationKindEnumType = new GraphQLEnumType({
    name: "NotificationKind",
    description: "Event type that triggered a notification.",
    values: {
        COMMENT: { value: NotificationEventType.COMMENT },
        REPLY: { value: NotificationEventType.REPLY },
    },
});

export const NotificationGraphQLType: GraphQLObjectType<NotificationSource, GraphQLContext> =
    new GraphQLObjectType<NotificationSource, GraphQLContext>({
        name: "Notification",
        description: "Persisted user notification triggered by comments and replies.",
        fields: () => ({
            id: {
                type: new GraphQLNonNull(GraphQLID),
                resolve: (parent) => resolveIdString(parent._id ?? parent.id),
            },
            senderId: {
                type: new GraphQLNonNull(GraphQLID),
                resolve: (parent) => resolveIdString(parent.senderId),
            },
            sender: {
                type: userType,
                resolve: async (parent) => {
                    if (!parent.senderId) return null;
                    if (typeof parent.senderId === "object" && "userName" in (parent.senderId as object)) {
                        return parent.senderId as UserSource;
                    }
                    const id = resolveIdString(parent.senderId);
                    return isValidObjectId(id) ? await userRepository.findByIdSafe(id) : null;
                },
            },
            recipientId: {
                type: new GraphQLNonNull(GraphQLID),
                resolve: (parent) => resolveIdString(parent.recipientId),
            },
            postId: {
                type: new GraphQLNonNull(GraphQLID),
                resolve: (parent) => resolveIdString(parent.postId),
            },
            commentId: {
                type: new GraphQLNonNull(GraphQLID),
                resolve: (parent) => resolveIdString(parent.commentId),
            },
            type: { type: new GraphQLNonNull(NotificationKindEnumType) },
            message: { type: new GraphQLNonNull(GraphQLString) },
            isSeen: { type: new GraphQLNonNull(GraphQLBoolean) },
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

export const NotificationListResponseType = new GraphQLObjectType({
    name: "NotificationListResponse",
    description: "User notifications list alongside unseen count (isSeen = false).",
    fields: {
        notifications: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(NotificationGraphQLType))),
        },
        unseenCount: { type: new GraphQLNonNull(GraphQLInt) },
    },
});

export const NotificationResponseType = new GraphQLObjectType({
    name: "NotificationResponse",
    description: "Response wrapper containing a single notification.",
    fields: {
        success: { type: GraphQLBoolean },
        message: { type: GraphQLString },
        data: { type: NotificationGraphQLType },
    },
});

export const MarkAllSeenResponseType = new GraphQLObjectType({
    name: "MarkAllSeenResponse",
    description: "Response wrapper returned after marking all notifications as seen.",
    fields: {
        success: { type: GraphQLBoolean },
        message: { type: GraphQLString },
        modifiedCount: { type: new GraphQLNonNull(GraphQLInt) },
    },
});
