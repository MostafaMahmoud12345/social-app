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
exports.BlockService = void 0;
const tsyringe_1 = require("tsyringe");
const tokens_1 = require("../../../lib/di/tokens");
const block_repository_1 = require("../repository/block.repository");
const friend_repository_1 = require("../repository/friend.repository");
const friendRequest_repository_1 = require("../repository/friendRequest.repository");
const user_repository_1 = require("../repository/user.repository");
const errors_1 = require("../errors");
let BlockService = class BlockService {
    blockRepository;
    friendRepository;
    friendRequestRepository;
    userRepository;
    cacheProvider;
    constructor(blockRepository, friendRepository, friendRequestRepository, userRepository, cacheProvider) {
        this.blockRepository = blockRepository;
        this.friendRepository = friendRepository;
        this.friendRequestRepository = friendRequestRepository;
        this.userRepository = userRepository;
        this.cacheProvider = cacheProvider;
    }
    blockUser = async (currentUserId, targetUserId) => {
        if (currentUserId === targetUserId)
            throw errors_1.cannotBlockSelf;
        const targetUser = await this.userRepository.findByIdSafe(targetUserId);
        if (!targetUser)
            throw errors_1.userNotExist;
        const existingBlock = await this.blockRepository.getOne({
            blockerId: currentUserId,
            blockedId: targetUserId,
        });
        if (existingBlock)
            throw errors_1.alreadyBlocked;
        await this.blockRepository.create({ blockerId: currentUserId, blockedId: targetUserId });
        await this.friendRepository.deleteFriendship(currentUserId, targetUserId);
        const keyfreind1 = `friends : ${currentUserId}`;
        const keyfreind2 = `friends : ${targetUserId}`;
        await this.cacheProvider.sRem(keyfreind1, targetUserId);
        await this.cacheProvider.sRem(keyfreind2, currentUserId);
        const key1 = `blockUser : ${currentUserId}`;
        const key2 = `blockUser : ${targetUserId}`;
        await this.cacheProvider.sAdd(key1, targetUserId);
        await this.cacheProvider.sAdd(key2, currentUserId);
    };
    unblockUser = async (currentUserId, targetUserId) => {
        const existingBlock = await this.blockRepository.getOne({
            blockerId: currentUserId,
            blockedId: targetUserId,
        });
        if (!existingBlock)
            throw errors_1.notBlocked;
        const key1 = `blockUser : ${currentUserId}`;
        const key2 = `blockUser : ${targetUserId}`;
        await this.cacheProvider.sRem(key1, targetUserId);
        await this.cacheProvider.sRem(key2, currentUserId);
        await this.blockRepository.delete({
            blockerId: currentUserId,
            blockedId: targetUserId,
        });
    };
};
exports.BlockService = BlockService;
exports.BlockService = BlockService = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.BlockRepository)),
    __param(1, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendRepository)),
    __param(2, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendRequestRepository)),
    __param(3, (0, tsyringe_1.inject)(tokens_1.TOKENS.UserRepository)),
    __param(4, (0, tsyringe_1.inject)(tokens_1.TOKENS.CacheProvider)),
    __metadata("design:paramtypes", [block_repository_1.BlockRepository, friend_repository_1.FriendRepository, friendRequest_repository_1.FriendRequestRepository, user_repository_1.UserRepository, Object])
], BlockService);
