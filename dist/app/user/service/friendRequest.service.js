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
exports.FriendRequestService = void 0;
const tsyringe_1 = require("tsyringe");
const tokens_1 = require("../../../lib/di/tokens");
const friendRequest_repository_1 = require("../repository/friendRequest.repository");
const friend_repository_1 = require("../repository/friend.repository");
const block_repository_1 = require("../repository/block.repository");
const user_repository_1 = require("../repository/user.repository");
const errors_1 = require("../errors");
const error_1 = require("../../../lib/error/error");
let FriendRequestService = class FriendRequestService {
    friendRequestRepository;
    friendRepository;
    blockRepository;
    userRepository;
    cacheProvider;
    constructor(friendRequestRepository, friendRepository, blockRepository, userRepository, cacheProvider) {
        this.friendRequestRepository = friendRequestRepository;
        this.friendRepository = friendRepository;
        this.blockRepository = blockRepository;
        this.userRepository = userRepository;
        this.cacheProvider = cacheProvider;
    }
    sendFriendRequest = async (currentUserId, targetUserId) => {
        const key = `friends : ${currentUserId}`;
        if (currentUserId === targetUserId)
            throw errors_1.cannotSendRequestToSelf;
        const targetUser = await this.userRepository.getOne({ _id: targetUserId });
        if (!targetUser)
            throw errors_1.userNotExist;
        const isFreinds = await this.cacheProvider.sIsMember(key, targetUserId);
        if (isFreinds)
            throw errors_1.alreadyFriends;
        const isBlocked = await this.blockRepository.getOne({
            $or: [{ blockerId: currentUserId, blockedId: targetUserId },
                { blockerId: targetUserId, blockedId: currentUserId }]
        });
        if (isBlocked)
            throw errors_1.userBlocked;
        const existingRequest = await this.friendRequestRepository.getOne({
            $or: [{ senderId: currentUserId, receiverId: targetUserId },
                { senderId: targetUserId, receiverId: currentUserId }]
        });
        ;
        if (existingRequest)
            throw errors_1.friendRequestAlreadySent;
        return await this.friendRequestRepository.create({
            senderId: currentUserId,
            receiverId: targetUserId,
        });
    };
    acceptFriendRequest = async (currentUserId, requestId) => {
        const request = await this.friendRequestRepository.getOne({ _id: requestId });
        if (!request)
            throw errors_1.friendRequestNotFound;
        if (request.receiverId.toString() !== currentUserId)
            throw new error_1.AppError('not allow to accept this request', 403);
        await this.friendRepository.create({
            userId: currentUserId,
            friendId: request.senderId,
        });
        const key1 = `friends : ${currentUserId}`;
        const key2 = `friends : ${request.senderId.toString()}`;
        await this.cacheProvider.sAdd(key1, request.senderId.toString());
        await this.cacheProvider.sAdd(key2, currentUserId);
        await this.friendRequestRepository.delete({ _id: requestId });
    };
    rejectFriendRequest = async (currentUserId, requestId) => {
        const request = await this.friendRequestRepository.getOne({ _id: requestId });
        if (!request)
            throw errors_1.friendRequestNotFound;
        if (request.receiverId.toString() !== currentUserId)
            throw new error_1.AppError('not allow to reject this request', 403);
        const key1 = `friends : ${currentUserId}`;
        const key2 = `friends : ${request.senderId.toString()}`;
        await this.cacheProvider.sRem(key1, request.senderId.toString());
        await this.cacheProvider.sRem(key2, currentUserId);
        await this.friendRequestRepository.delete({ _id: requestId });
    };
    getFriendRequests = async (currentUserId) => {
        return await this.friendRequestRepository.getReceivedRequests(currentUserId);
    };
};
exports.FriendRequestService = FriendRequestService;
exports.FriendRequestService = FriendRequestService = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendRequestRepository)),
    __param(1, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendRepository)),
    __param(2, (0, tsyringe_1.inject)(tokens_1.TOKENS.BlockRepository)),
    __param(3, (0, tsyringe_1.inject)(tokens_1.TOKENS.UserRepository)),
    __param(4, (0, tsyringe_1.inject)(tokens_1.TOKENS.CacheProvider)),
    __metadata("design:paramtypes", [friendRequest_repository_1.FriendRequestRepository, friend_repository_1.FriendRepository, block_repository_1.BlockRepository, user_repository_1.UserRepository, Object])
], FriendRequestService);
