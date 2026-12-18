import { AppError } from "../../lib/error/error";

export const notificationNotFound = new AppError("Notification not found", 404);
export const notNotificationOwner = new AppError("You are not allowed to perform this action on this notification", 403);
