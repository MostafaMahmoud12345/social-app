import {
    GraphQLBoolean,
    GraphQLEnumType,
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
import { isUserOnline } from "../../../lib/socket/socket";
import { isValidObjectId, resolveIdString } from "../../../lib/utils/validation";
import { GraphQLContext } from "../../../graphql/graphql.context";
import { formatIsoDate, GenderEnumType } from "../../../graphql/graphql.types";
import { onModel } from "../interface/message.interface";
import { UserRepository } from "../repository/user.repository";

const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);

export interface UserSource {
    _id?: unknown;
    id?: unknown;
    userName?: string;
    email?: string;
    bio?: string;
    phoneNumber?: string;
    profilePicturePath?: string;
    gender?: number;
    isPrivate?: boolean;
    isVerified?: boolean;
    friendsCount?: number;
    createdAt?: unknown;
    updatedAt?: unknown;
}

export interface MessageSource {
    _id?: unknown;
    id?: unknown;
    text?: string;
    from?: unknown;
    to?: unknown;
    onModel?: string;
    createdAt?: unknown;
    updatedAt?: unknown;
}

export interface GroupSource {
    _id?: unknown;
    id?: unknown;
    name?: string;
    roomId?: string;
    users?: unknown[];
    admins?: unknown[];
    createdAt?: unknown;
}

export const MessageTargetModelEnumType = new GraphQLEnumType({
    name: "MessageTargetModel",
    description: "Target model for a message (direct user message or group message).",
    values: {
        USER: { value: onModel.User },
        GROUP: { value: onModel.Group },
    },
});

export const userType: GraphQLObjectType<UserSource, GraphQLContext> = new GraphQLObjectType<
    UserSource,
    GraphQLContext
>({
    name: "User",
    description: "Public user profile. Sensitive fields such as password are never exposed.",
    fields: () => ({
        id: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent._id ?? parent.id),
        },
        userName: { type: GraphQLString },
        email: { type: GraphQLString },
        bio: { type: GraphQLString },
        phoneNumber: { type: GraphQLString },
        profilePicturePath: { type: GraphQLString },
        gender: { type: GenderEnumType },
        isPrivate: { type: GraphQLBoolean },
        isVerified: { type: GraphQLBoolean },
        friendsCount: { type: GraphQLInt },
        isOnline: {
            type: GraphQLBoolean,
            description: "Whether the user currently has an active Socket.io connection.",
            resolve: (parent) => {
                const id = resolveIdString(parent._id ?? parent.id);
                return id ? isUserOnline(id) : false;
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

export const MessageType: GraphQLObjectType<MessageSource, GraphQLContext> = new GraphQLObjectType<
    MessageSource,
    GraphQLContext
>({
    name: "Message",
    description: "Persisted chat message stored in MongoDB via Socket.io or messaging service.",
    fields: () => ({
        id: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent._id ?? parent.id),
        },
        text: { type: new GraphQLNonNull(GraphQLString) },
        onModel: { type: new GraphQLNonNull(MessageTargetModelEnumType) },
        fromId: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent.from),
        },
        toId: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent.to),
        },
        from: {
            type: userType,
            resolve: async (parent) => {
                if (!parent.from) return null;
                if (typeof parent.from === "object" && "userName" in (parent.from as object)) {
                    return parent.from as UserSource;
                }
                const fromId = resolveIdString(parent.from);
                return isValidObjectId(fromId) ? await userRepository.findByIdSafe(fromId) : null;
            },
        },
        toUser: {
            type: userType,
            description: "Populated recipient user for direct messages (null for group messages).",
            resolve: async (parent) => {
                if (parent.onModel !== onModel.User || !parent.to) return null;
                if (typeof parent.to === "object" && "userName" in (parent.to as object)) {
                    return parent.to as UserSource;
                }
                const toId = resolveIdString(parent.to);
                return isValidObjectId(toId) ? await userRepository.findByIdSafe(toId) : null;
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

export const GroupType: GraphQLObjectType<GroupSource, GraphQLContext> = new GraphQLObjectType<
    GroupSource,
    GraphQLContext
>({
    name: "Group",
    description: "Chat group metadata.",
    fields: () => ({
        id: {
            type: new GraphQLNonNull(GraphQLID),
            resolve: (parent) => resolveIdString(parent._id ?? parent.id),
        },
        name: { type: new GraphQLNonNull(GraphQLString) },
        roomId: { type: new GraphQLNonNull(GraphQLString) },
        users: {
            type: new GraphQLList(GraphQLID),
            resolve: (parent) => (Array.isArray(parent.users) ? parent.users.map(resolveIdString) : []),
        },
        admins: {
            type: new GraphQLList(GraphQLID),
            resolve: (parent) => (Array.isArray(parent.admins) ? parent.admins.map(resolveIdString) : []),
        },
        createdAt: {
            type: GraphQLString,
            resolve: (parent) => formatIsoDate(parent.createdAt),
        },
    }),
});

export const UpdateProfileInputType = new GraphQLInputObjectType({
    name: "UpdateProfileInput",
    description: "Input payload for updating the authenticated user's profile.",
    fields: {
        userName: { type: GraphQLString },
        bio: { type: GraphQLString },
        phoneNumber: { type: GraphQLString },
        gender: { type: GenderEnumType },
    },
});

export const MessageHistoryInputType = new GraphQLInputObjectType({
    name: "MessageHistoryInput",
    description: "Input payload for loading direct message history with another user.",
    fields: {
        friendId: { type: new GraphQLNonNull(GraphQLID) },
    },
});

export const GroupMessageHistoryInputType = new GraphQLInputObjectType({
    name: "GroupMessageHistoryInput",
    description: "Input payload for loading group message history (caller must be a member).",
    fields: {
        groupId: { type: new GraphQLNonNull(GraphQLID) },
    },
});

export const UserResponseType = new GraphQLObjectType({
    name: "UserResponse",
    description: "Response wrapper containing a user profile.",
    fields: {
        success: { type: GraphQLBoolean },
        message: { type: GraphQLString },
        data: { type: userType },
    },
});
