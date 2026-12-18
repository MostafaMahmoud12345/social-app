import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { GraphQLContext, requireGraphQLAuth, toGraphQLError } from "../../../graphql/graphql.context";
import { NotificationService } from "../service/notification.service";

const notificationService = container.resolve<NotificationService>(TOKENS.NotificationService);

export const notificationsResolver = async (
    _parent: unknown,
    _args: Record<string, never>,
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        return await notificationService.getUserNotifications(userId);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const markNotificationSeenResolver = async (
    _parent: unknown,
    args: { id: string },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const notification = await notificationService.markNotificationAsSeen(args.id, userId);
        return {
            success: true,
            message: "Notification marked as seen",
            data: notification,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const markAllNotificationsSeenResolver = async (
    _parent: unknown,
    _args: Record<string, never>,
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const { modifiedCount } = await notificationService.markAllNotificationsAsSeen(userId);
        return {
            success: true,
            message: "All notifications marked as seen",
            modifiedCount,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const deleteNotificationResolver = async (
    _parent: unknown,
    args: { id: string },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        await notificationService.deleteNotification(args.id, userId);
        return {
            success: true,
            message: "Notification deleted successfully",
            deletedCount: 1,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};
