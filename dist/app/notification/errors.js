"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notNotificationOwner = exports.notificationNotFound = void 0;
const error_1 = require("../../lib/error/error");
exports.notificationNotFound = new error_1.AppError("Notification not found", 404);
exports.notNotificationOwner = new error_1.AppError("You are not allowed to perform this action on this notification", 403);
