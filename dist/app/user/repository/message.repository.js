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
exports.MessageRepository = void 0;
const mongoose_1 = require("mongoose");
const tsyringe_1 = require("tsyringe");
const abstract_repository_1 = require("../../../lib/abstract.repository/abstract.repository");
const message_interface_1 = require("../interface/message.interface");
const message_model_1 = require("../model/message.model");
let MessageRepository = class MessageRepository extends abstract_repository_1.AbstractRepository {
    constructor() {
        super(message_model_1.Message);
    }
    async findPrivateConversation(userId, friendId) {
        const userObjectId = new mongoose_1.Types.ObjectId(userId);
        const friendObjectId = new mongoose_1.Types.ObjectId(friendId);
        return await this.model
            .find({
            onModel: message_interface_1.onModel.User,
            $or: [
                { from: userObjectId, to: friendObjectId },
                { from: friendObjectId, to: userObjectId },
            ],
        })
            .sort({ createdAt: 1 })
            .populate([
            { path: "from", select: "userName profilePicturePath" },
            { path: "to", select: "userName profilePicturePath" },
        ]);
    }
    async findGroupConversation(groupId) {
        return await this.model
            .find({
            to: new mongoose_1.Types.ObjectId(groupId),
            onModel: message_interface_1.onModel.Group,
        })
            .sort({ createdAt: 1 })
            .populate([{ path: "from", select: "userName profilePicturePath" }]);
    }
};
exports.MessageRepository = MessageRepository;
exports.MessageRepository = MessageRepository = __decorate([
    (0, tsyringe_1.injectable)(),
    __metadata("design:paramtypes", [])
], MessageRepository);
