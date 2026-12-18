import { Router } from "express";
import container from "../../lib/di/container";
import { TOKENS } from "../../lib/di/tokens";
import { authGuard } from "../../lib/auth/authGuard";
import { NotificationController } from "./controller/notification.controller";

const notificationController = container.resolve<NotificationController>(TOKENS.NotificationController);

export const notificationRouter = Router();

notificationRouter.use(authGuard);

notificationRouter.get("/", notificationController.getUserNotifications);
notificationRouter.patch("/seen", notificationController.markAllNotificationsAsSeen);
notificationRouter.patch("/:notificationId/seen", notificationController.markNotificationAsSeen);
notificationRouter.delete("/:notificationId", notificationController.deleteNotification);
