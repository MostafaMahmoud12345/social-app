"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRouter = void 0;
const express_1 = require("express");
const container_1 = __importDefault(require("../../lib/di/container"));
const tokens_1 = require("../../lib/di/tokens");
const authGuard_1 = require("../../lib/auth/authGuard");
const notificationController = container_1.default.resolve(tokens_1.TOKENS.NotificationController);
exports.notificationRouter = (0, express_1.Router)();
exports.notificationRouter.use(authGuard_1.authGuard);
exports.notificationRouter.get("/", notificationController.getUserNotifications);
exports.notificationRouter.patch("/seen", notificationController.markAllNotificationsAsSeen);
exports.notificationRouter.patch("/:notificationId/seen", notificationController.markNotificationAsSeen);
exports.notificationRouter.delete("/:notificationId", notificationController.deleteNotification);
