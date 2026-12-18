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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const tsyringe_1 = require("tsyringe");
const user_repository_1 = require("../repository/user.repository");
const friend_repository_1 = require("../repository/friend.repository");
const block_repository_1 = require("../repository/block.repository");
const error_1 = require("../../../lib/error/error");
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const errors_1 = require("../errors");
const group_repository_1 = require("../repository/group.repository");
const message_repository_1 = require("../repository/message.repository");
const message_interface_1 = require("../interface/message.interface");
let UserService = class UserService {
    userRepository;
    friendRepository;
    blockRepository;
    cloudProvider;
    cacheProvider;
    groupRepository;
    messageRepository;
    constructor(userRepository, friendRepository, blockRepository, cloudProvider, cacheProvider, groupRepository, messageRepository) {
        this.userRepository = userRepository;
        this.friendRepository = friendRepository;
        this.blockRepository = blockRepository;
        this.cloudProvider = cloudProvider;
        this.cacheProvider = cacheProvider;
        this.groupRepository = groupRepository;
        this.messageRepository = messageRepository;
    }
    uploadProfilePicture = async (file, userId) => {
        if (!file)
            throw new error_1.AppError("Profile picture file is required", 400);
        file.buffer = node_fs_1.default.readFileSync(file.path);
        const key = await this.cloudProvider.uploudFile(file, `users/${userId}`);
        await this.userRepository.update({ _id: userId }, { profilePicturePath: key });
    };
    generatePresigneUrl = async (file, userId) => {
        return await this.cloudProvider.generatePresigneUrl(file, `users/${userId}`);
    };
    deletProfilePicture = async (userId) => {
        const user = await this.userRepository.getOne({ _id: userId });
        if (!user?.profilePicturePath) {
            throw new error_1.AppError("profile picture not found", 404);
        }
        await this.cloudProvider.deleteFile(user.profilePicturePath);
        await this.userRepository.update({ _id: userId }, { $unset: { profilePicturePath: "" } });
    };
    getMyProfile = async (userId) => {
        const user = await this.userRepository.findByIdSafe(userId);
        if (!user)
            throw errors_1.userNotExist;
        return user;
    };
    getUserProfile = async (targetUserId, currentUserId) => {
        const targetUser = await this.userRepository.findByIdSafe(targetUserId);
        if (!targetUser)
            throw errors_1.userNotExist;
        const isBlocked = await this.blockRepository.getOne({ $or: [{ blockerId: currentUserId, blockedId: targetUserId },
                { blockerId: targetUserId, blockedId: currentUserId }] });
        if (isBlocked)
            throw errors_1.userBlocked;
        const isOwner = targetUser._id.toString() === currentUserId;
        const key = `friends : ${currentUserId}`;
        const isFriend = await this.cacheProvider.sIsMember(key, targetUserId);
        if (targetUser.isPrivate && !isOwner && !isFriend) {
            const friendsCount = await this.friendRepository.countUserFriends(targetUserId);
            return {
                _id: targetUser._id,
                userName: targetUser.userName,
                profilePicturePath: targetUser.profilePicturePath,
                isPrivate: targetUser.isPrivate,
                friendsCount,
            };
        }
        return targetUser;
    };
    updateProfile = async (userId, dto) => {
        const updatedUser = await this.userRepository.update({ _id: userId, isDeleted: false }, {
            ...(dto.userName !== undefined && { userName: dto.userName }),
            ...(dto.bio !== undefined && { bio: dto.bio }),
            ...(dto.phoneNumber !== undefined && { phoneNumber: dto.phoneNumber }),
            ...(dto.gender !== undefined && { gender: dto.gender }),
        }, { new: true, select: "-password" });
        if (!updatedUser)
            throw errors_1.userNotExist;
        return updatedUser;
    };
    creatGroup = async (userId, creatGroupDto) => {
        creatGroupDto.users?.push(userId);
        const group = await this.groupRepository.create({
            name: creatGroupDto.name,
            users: creatGroupDto.users ?? [],
            admins: [userId],
            roomId: node_crypto_1.default.randomUUID()
        });
        return group;
    };
    getMyGroups = async (userId) => {
        const myGroups = await this.groupRepository.getMany({
            users: { $in: [userId] },
        });
        return myGroups;
    };
    async getPrivateMessages(userId, friendId) {
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const validFriendId = (0, validation_1.assertValidObjectId)(friendId, "friendId");
        return await this.messageRepository.findPrivateConversation(validUserId, validFriendId);
    }
    async getGroupMessages(userId, groupId) {
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const validGroupId = (0, validation_1.assertValidObjectId)(groupId, "groupId");
        const group = await this.groupRepository.getOne({
            _id: validGroupId,
            users: { $in: [validUserId] },
        });
        if (!group) {
            throw new error_1.AppError("Group not found or you are not a member", 403);
        }
        return await this.messageRepository.findGroupConversation(validGroupId);
    }
    async saveMessage(userId, data) {
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const validTo = (0, validation_1.assertValidObjectId)(data.to, "receiverId");
        const text = (0, validation_1.assertNonEmptyString)(data.text, "text", { minLength: 1, maxLength: 2000 });
        const msg = await this.messageRepository.create({
            from: validUserId,
            to: validTo,
            text,
            onModel: data.onModel,
        });
        const populate = data.onModel === message_interface_1.onModel.User
            ? [
                { path: "from", select: "userName profilePicturePath" },
                { path: "to", select: "userName profilePicturePath" },
            ]
            : [{ path: "from", select: "userName profilePicturePath" }];
        return (await this.messageRepository.getOne({ _id: msg._id }, { populate })) ?? msg;
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.UserRepository)),
    __param(1, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendRepository)),
    __param(2, (0, tsyringe_1.inject)(tokens_1.TOKENS.BlockRepository)),
    __param(3, (0, tsyringe_1.inject)(tokens_1.TOKENS.CloudProvider)),
    __param(4, (0, tsyringe_1.inject)(tokens_1.TOKENS.CacheProvider)),
    __param(5, (0, tsyringe_1.inject)(tokens_1.TOKENS.GroupRepository)),
    __param(6, (0, tsyringe_1.inject)(tokens_1.TOKENS.MessageRepository)),
    __metadata("design:paramtypes", [user_repository_1.UserRepository, friend_repository_1.FriendRepository, block_repository_1.BlockRepository, Object, Object, group_repository_1.GroupRepository, message_repository_1.MessageRepository])
], UserService);
