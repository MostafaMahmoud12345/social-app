"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserResponseType = exports.GroupMessageHistoryInputType = exports.MessageHistoryInputType = exports.UpdateProfileInputType = exports.GroupType = exports.MessageType = exports.userType = exports.MessageTargetModelEnumType = void 0;
const type_1 = require("graphql/type");
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const socket_1 = require("../../../lib/socket/socket");
const validation_1 = require("../../../lib/utils/validation");
const graphql_types_1 = require("../../../graphql/graphql.types");
const message_interface_1 = require("../interface/message.interface");
const userRepository = container_1.default.resolve(tokens_1.TOKENS.UserRepository);
exports.MessageTargetModelEnumType = new type_1.GraphQLEnumType({
    name: "MessageTargetModel",
    description: "Target model for a message (direct user message or group message).",
    values: {
        USER: { value: message_interface_1.onModel.User },
        GROUP: { value: message_interface_1.onModel.Group },
    },
});
exports.userType = new type_1.GraphQLObjectType({
    name: "User",
    description: "Public user profile. Sensitive fields such as password are never exposed.",
    fields: () => ({
        id: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent._id ?? parent.id),
        },
        userName: { type: type_1.GraphQLString },
        email: { type: type_1.GraphQLString },
        bio: { type: type_1.GraphQLString },
        phoneNumber: { type: type_1.GraphQLString },
        profilePicturePath: { type: type_1.GraphQLString },
        gender: { type: graphql_types_1.GenderEnumType },
        isPrivate: { type: type_1.GraphQLBoolean },
        isVerified: { type: type_1.GraphQLBoolean },
        friendsCount: { type: type_1.GraphQLInt },
        isOnline: {
            type: type_1.GraphQLBoolean,
            description: "Whether the user currently has an active Socket.io connection.",
            resolve: (parent) => {
                const id = (0, validation_1.resolveIdString)(parent._id ?? parent.id);
                return id ? (0, socket_1.isUserOnline)(id) : false;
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
exports.MessageType = new type_1.GraphQLObjectType({
    name: "Message",
    description: "Persisted chat message stored in MongoDB via Socket.io or messaging service.",
    fields: () => ({
        id: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent._id ?? parent.id),
        },
        text: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
        onModel: { type: new type_1.GraphQLNonNull(exports.MessageTargetModelEnumType) },
        fromId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.from),
        },
        toId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.to),
        },
        from: {
            type: exports.userType,
            resolve: async (parent) => {
                if (!parent.from)
                    return null;
                if (typeof parent.from === "object" && "userName" in parent.from) {
                    return parent.from;
                }
                const fromId = (0, validation_1.resolveIdString)(parent.from);
                return (0, validation_1.isValidObjectId)(fromId) ? await userRepository.findByIdSafe(fromId) : null;
            },
        },
        toUser: {
            type: exports.userType,
            description: "Populated recipient user for direct messages (null for group messages).",
            resolve: async (parent) => {
                if (parent.onModel !== message_interface_1.onModel.User || !parent.to)
                    return null;
                if (typeof parent.to === "object" && "userName" in parent.to) {
                    return parent.to;
                }
                const toId = (0, validation_1.resolveIdString)(parent.to);
                return (0, validation_1.isValidObjectId)(toId) ? await userRepository.findByIdSafe(toId) : null;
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
exports.GroupType = new type_1.GraphQLObjectType({
    name: "Group",
    description: "Chat group metadata.",
    fields: () => ({
        id: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent._id ?? parent.id),
        },
        name: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
        roomId: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
        users: {
            type: new type_1.GraphQLList(type_1.GraphQLID),
            resolve: (parent) => (Array.isArray(parent.users) ? parent.users.map(validation_1.resolveIdString) : []),
        },
        admins: {
            type: new type_1.GraphQLList(type_1.GraphQLID),
            resolve: (parent) => (Array.isArray(parent.admins) ? parent.admins.map(validation_1.resolveIdString) : []),
        },
        createdAt: {
            type: type_1.GraphQLString,
            resolve: (parent) => (0, graphql_types_1.formatIsoDate)(parent.createdAt),
        },
    }),
});
exports.UpdateProfileInputType = new type_1.GraphQLInputObjectType({
    name: "UpdateProfileInput",
    description: "Input payload for updating the authenticated user's profile.",
    fields: {
        userName: { type: type_1.GraphQLString },
        bio: { type: type_1.GraphQLString },
        phoneNumber: { type: type_1.GraphQLString },
        gender: { type: graphql_types_1.GenderEnumType },
    },
});
exports.MessageHistoryInputType = new type_1.GraphQLInputObjectType({
    name: "MessageHistoryInput",
    description: "Input payload for loading direct message history with another user.",
    fields: {
        friendId: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
    },
});
exports.GroupMessageHistoryInputType = new type_1.GraphQLInputObjectType({
    name: "GroupMessageHistoryInput",
    description: "Input payload for loading group message history (caller must be a member).",
    fields: {
        groupId: { type: new type_1.GraphQLNonNull(type_1.GraphQLID) },
    },
});
exports.UserResponseType = new type_1.GraphQLObjectType({
    name: "UserResponse",
    description: "Response wrapper containing a user profile.",
    fields: {
        success: { type: type_1.GraphQLBoolean },
        message: { type: type_1.GraphQLString },
        data: { type: exports.userType },
    },
});
