"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkAllSeenResponseType = exports.NotificationResponseType = exports.NotificationListResponseType = exports.NotificationGraphQLType = exports.NotificationKindEnumType = void 0;
const type_1 = require("graphql/type");
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const graphql_types_1 = require("../../../graphql/graphql.types");
const user_type_1 = require("../../user/graphql/user.type");
const notification_interface_1 = require("../interface/notification.interface");
const userRepository = container_1.default.resolve(tokens_1.TOKENS.UserRepository);
exports.NotificationKindEnumType = new type_1.GraphQLEnumType({
    name: "NotificationKind",
    description: "Event type that triggered a notification.",
    values: {
        COMMENT: { value: notification_interface_1.NotificationType.COMMENT },
        REPLY: { value: notification_interface_1.NotificationType.REPLY },
    },
});
exports.NotificationGraphQLType = new type_1.GraphQLObjectType({
    name: "Notification",
    description: "Persisted user notification triggered by comments and replies.",
    fields: () => ({
        id: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent._id ?? parent.id),
        },
        senderId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.senderId),
        },
        sender: {
            type: user_type_1.userType,
            resolve: async (parent) => {
                if (!parent.senderId)
                    return null;
                if (typeof parent.senderId === "object" && "userName" in parent.senderId) {
                    return parent.senderId;
                }
                const id = (0, validation_1.resolveIdString)(parent.senderId);
                return (0, validation_1.isValidObjectId)(id) ? await userRepository.findByIdSafe(id) : null;
            },
        },
        recipientId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.recipientId),
        },
        postId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.postId),
        },
        commentId: {
            type: new type_1.GraphQLNonNull(type_1.GraphQLID),
            resolve: (parent) => (0, validation_1.resolveIdString)(parent.commentId),
        },
        type: { type: new type_1.GraphQLNonNull(exports.NotificationKindEnumType) },
        message: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) },
        isSeen: { type: new type_1.GraphQLNonNull(type_1.GraphQLBoolean) },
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
exports.NotificationListResponseType = new type_1.GraphQLObjectType({
    name: "NotificationListResponse",
    description: "User notifications list alongside unseen count (isSeen = false).",
    fields: {
        notifications: {
            type: new type_1.GraphQLNonNull(new type_1.GraphQLList(new type_1.GraphQLNonNull(exports.NotificationGraphQLType))),
        },
        unseenCount: { type: new type_1.GraphQLNonNull(type_1.GraphQLInt) },
    },
});
exports.NotificationResponseType = new type_1.GraphQLObjectType({
    name: "NotificationResponse",
    description: "Response wrapper containing a single notification.",
    fields: {
        success: { type: type_1.GraphQLBoolean },
        message: { type: type_1.GraphQLString },
        data: { type: exports.NotificationGraphQLType },
    },
});
exports.MarkAllSeenResponseType = new type_1.GraphQLObjectType({
    name: "MarkAllSeenResponse",
    description: "Response wrapper returned after marking all notifications as seen.",
    fields: {
        success: { type: type_1.GraphQLBoolean },
        message: { type: type_1.GraphQLString },
        modifiedCount: { type: new type_1.GraphQLNonNull(type_1.GraphQLInt) },
    },
});
