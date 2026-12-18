"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNotificationResolver = exports.markAllNotificationsSeenResolver = exports.markNotificationSeenResolver = exports.notificationsResolver = void 0;
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const graphql_context_1 = require("../../../graphql/graphql.context");
const notificationService = container_1.default.resolve(tokens_1.TOKENS.NotificationService);
const notificationsResolver = async (_parent, _args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        return await notificationService.getUserNotifications(userId);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.notificationsResolver = notificationsResolver;
const markNotificationSeenResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const notification = await notificationService.markNotificationAsSeen(args.id, userId);
        return {
            success: true,
            message: "Notification marked as seen",
            data: notification,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.markNotificationSeenResolver = markNotificationSeenResolver;
const markAllNotificationsSeenResolver = async (_parent, _args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const { modifiedCount } = await notificationService.markAllNotificationsAsSeen(userId);
        return {
            success: true,
            message: "All notifications marked as seen",
            modifiedCount,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.markAllNotificationsSeenResolver = markAllNotificationsSeenResolver;
const deleteNotificationResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        await notificationService.deleteNotification(args.id, userId);
        return {
            success: true,
            message: "Notification deleted successfully",
            deletedCount: 1,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.deleteNotificationResolver = deleteNotificationResolver;
