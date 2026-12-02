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
exports.FriendService = void 0;
const tsyringe_1 = require("tsyringe");
const tokens_1 = require("../../../lib/di/tokens");
const friend_repository_1 = require("../repository/friend.repository");
const user_repository_1 = require("../repository/user.repository");
const errors_1 = require("../errors");
let FriendService = class FriendService {
    friendRepository;
    userRepository;
    cacheProvider;
    constructor(friendRepository, userRepository, cacheProvider) {
        this.friendRepository = friendRepository;
        this.userRepository = userRepository;
        this.cacheProvider = cacheProvider;
    }
    getFriends = async (userId) => {
        const user = await this.userRepository.findByIdSafe(userId);
        if (!user)
            throw errors_1.userNotExist;
        const friendships = await this.friendRepository.getUserFriends(userId);
        return friendships.map((f) => f.userId._id.toString() === userId ? f.friendId : f.userId);
    };
    unfriendUser = async (currentUserId, targetUserId) => {
        const targetUser = await this.userRepository.findByIdSafe(targetUserId);
        if (!targetUser)
            throw errors_1.userNotExist;
        const key = `friends : ${currentUserId}`;
        const existingFriendship = await this.cacheProvider.sIsMember(key, targetUserId);
        if (!existingFriendship)
            throw errors_1.notFriends;
        await this.friendRepository.deleteFriendship(currentUserId, targetUserId);
        await this.cacheProvider.sRem(`friends : ${currentUserId}`, targetUserId);
        await this.cacheProvider.sRem(`friends : ${targetUserId}`, currentUserId);
    };
};
exports.FriendService = FriendService;
exports.FriendService = FriendService = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendRepository)),
    __param(1, (0, tsyringe_1.inject)(tokens_1.TOKENS.UserRepository)),
    __param(2, (0, tsyringe_1.inject)(tokens_1.TOKENS.CacheProvider)),
    __metadata("design:paramtypes", [friend_repository_1.FriendRepository, user_repository_1.UserRepository, Object])
], FriendService);
