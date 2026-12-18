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
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationRepository = void 0;
const tsyringe_1 = require("tsyringe");
const mongoose_1 = require("mongoose");
const abstract_repository_1 = require("../../../lib/abstract.repository/abstract.repository");
const notification_model_1 = require("../model/notification.model");
let NotificationRepository = class NotificationRepository extends abstract_repository_1.AbstractRepository {
    constructor() {
        super(notification_model_1.Notification);
    }
    async findByRecipient(recipientId) {
        return await this.model
            .find({ recipientId: new mongoose_1.Types.ObjectId(recipientId) })
            .sort({ createdAt: -1 })
            .populate("senderId", "userName profilePicturePath");
    }
    async countUnseen(recipientId) {
        return await this.count({
            recipientId: new mongoose_1.Types.ObjectId(recipientId),
            isSeen: false,
        });
    }
    async markAsSeen(notificationId, recipientId) {
        return await this.update({
            _id: new mongoose_1.Types.ObjectId(notificationId),
            recipientId: new mongoose_1.Types.ObjectId(recipientId),
        }, { isSeen: true }, { new: true });
    }
    async markAllAsSeen(recipientId) {
        return await this.updateMany({
            recipientId: new mongoose_1.Types.ObjectId(recipientId),
            isSeen: false,
        }, { isSeen: true });
    }
    async deleteByCommentIds(commentIds) {
        if (commentIds.length === 0) {
            return { acknowledged: true, deletedCount: 0 };
        }
        return await this.deleteMany({
            commentId: { $in: commentIds },
        });
    }
};
exports.NotificationRepository = NotificationRepository;
exports.NotificationRepository = NotificationRepository = __decorate([
    (0, tsyringe_1.injectable)(),
    __metadata("design:paramtypes", [])
], NotificationRepository);
exports.default = new NotificationRepository();
