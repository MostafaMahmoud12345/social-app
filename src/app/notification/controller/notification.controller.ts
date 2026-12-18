import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { NotificationService } from "../service/notification.service";

@injectable()
export class NotificationController {
    constructor(
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService
    ) {}

    getUserNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id as string;
            const data = await this.notificationService.getUserNotifications(userId);
            res.status(200).json({
                message: "Notifications retrieved successfully",
                success: true,
                data,
            });
        } catch (error) {
            next(error);
        }
    };

    markNotificationAsSeen = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id as string;
            const { notificationId } = req.params;
            const notification = await this.notificationService.markNotificationAsSeen(
                notificationId as string,
                userId
            );
            res.status(200).json({
                message: "Notification marked as seen",
                success: true,
                data: notification,
            });
        } catch (error) {
            next(error);
        }
    };

    markAllNotificationsAsSeen = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id as string;
            const result = await this.notificationService.markAllNotificationsAsSeen(userId);
            res.status(200).json({
                message: "All notifications marked as seen",
                success: true,
                data: result,
            });
        } catch (error) {
            next(error);
        }
    };

    deleteNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id as string;
            const { notificationId } = req.params;
            await this.notificationService.deleteNotification(notificationId as string, userId);
            res.status(200).json({
                message: "Notification deleted successfully",
                success: true,
            });
        } catch (error) {
            next(error);
        }
    };
}
