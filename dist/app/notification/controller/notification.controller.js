"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationController = void 0;
const tsyringe_1 = require("tsyringe");
const tokens_1 = require("../../../lib/di/tokens");
const notification_service_1 = require("../service/notification.service");
let NotificationController = class NotificationController {
    notificationService;
    constructor(notificationService) {
        this.notificationService = notificationService;
    }
    getUserNotifications = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const data = await this.notificationService.getUserNotifications(userId);
            res.status(200).json({
                message: "Notifications retrieved successfully",
                success: true,
                data,
            });
        }
        catch (error) {
            next(error);
        }
    };
    markNotificationAsSeen = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const { notificationId } = req.params;
            const notification = await this.notificationService.markNotificationAsSeen(notificationId, userId);
            res.status(200).json({
                message: "Notification marked as seen",
                success: true,
                data: notification,
            });
        }
        catch (error) {
            next(error);
        }
    };
    markAllNotificationsAsSeen = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const result = await this.notificationService.markAllNotificationsAsSeen(userId);
            res.status(200).json({
                message: "All notifications marked as seen",
                success: true,
                data: result,
            });
        }
        catch (error) {
            next(error);
        }
    };
    deleteNotification = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const { notificationId } = req.params;
            await this.notificationService.deleteNotification(notificationId, userId);
            res.status(200).json({
                message: "Notification deleted successfully",
                success: true,
            });
        }
        catch (error) {
            next(error);
        }
    };
};
exports.NotificationController = NotificationController;
exports.NotificationController = NotificationController = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.NotificationService)),
    __metadata("design:paramtypes", [notification_service_1.NotificationService])
], NotificationController);
