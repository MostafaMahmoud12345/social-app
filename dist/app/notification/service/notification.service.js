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
exports.NotificationService = void 0;
const tsyringe_1 = require("tsyringe");
const mongoose_1 = require("mongoose");
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const notification_repository_1 = require("../repository/notification.repository");
const notification_interface_1 = require("../interface/notification.interface");
const errors_1 = require("../errors");
let NotificationService = class NotificationService {
    notificationRepository;
    constructor(notificationRepository) {
        this.notificationRepository = notificationRepository;
    }
    createNotification = async (dto) => {
        const senderId = (0, validation_1.assertValidObjectId)(dto.senderId, "senderId");
        const recipientId = (0, validation_1.assertValidObjectId)(dto.recipientId, "recipientId");
        const postId = (0, validation_1.assertValidObjectId)(dto.postId, "postId");
        const commentId = (0, validation_1.assertValidObjectId)(dto.commentId, "commentId");
        if (senderId === recipientId) {
            return null;
        }
        const defaultMessage = dto.type === notification_interface_1.NotificationType.REPLY
            ? "replied to your comment"
            : "commented on your post";
        return await this.notificationRepository.create({
            senderId: new mongoose_1.Types.ObjectId(senderId),
            recipientId: new mongoose_1.Types.ObjectId(recipientId),
            postId: new mongoose_1.Types.ObjectId(postId),
            commentId: new mongoose_1.Types.ObjectId(commentId),
            type: dto.type,
            message: dto.message?.trim() || defaultMessage,
            isSeen: false,
        });
    };
    getUserNotifications = async (userId) => {
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const [notifications, unseenCount] = await Promise.all([
            this.notificationRepository.findByRecipient(validUserId),
            this.notificationRepository.countUnseen(validUserId),
        ]);
        return { notifications, unseenCount };
    };
    markNotificationAsSeen = async (notificationId, userId) => {
        const validNotificationId = (0, validation_1.assertValidObjectId)(notificationId, "notificationId");
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const existing = await this.notificationRepository.getOne({
            _id: new mongoose_1.Types.ObjectId(validNotificationId),
        });
        if (!existing)
            throw errors_1.notificationNotFound;
        if (existing.recipientId.toString() !== validUserId)
            throw errors_1.notNotificationOwner;
        const updated = await this.notificationRepository.markAsSeen(validNotificationId, validUserId);
        if (!updated)
            throw errors_1.notificationNotFound;
        return updated;
    };
    markAllNotificationsAsSeen = async (userId) => {
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const result = await this.notificationRepository.markAllAsSeen(validUserId);
        return { modifiedCount: result.modifiedCount ?? 0 };
    };
    deleteNotification = async (notificationId, userId) => {
        const validNotificationId = (0, validation_1.assertValidObjectId)(notificationId, "notificationId");
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const existing = await this.notificationRepository.getOne({
            _id: new mongoose_1.Types.ObjectId(validNotificationId),
        });
        if (!existing)
            throw errors_1.notificationNotFound;
        if (existing.recipientId.toString() !== validUserId)
            throw errors_1.notNotificationOwner;
        await this.notificationRepository.delete({ _id: new mongoose_1.Types.ObjectId(validNotificationId) });
    };
    deleteByCommentIds = async (commentIds) => {
        const result = await this.notificationRepository.deleteByCommentIds(commentIds);
        return result.deletedCount ?? 0;
    };
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.NotificationRepository)),
    __metadata("design:paramtypes", [notification_repository_1.NotificationRepository])
], NotificationService);
