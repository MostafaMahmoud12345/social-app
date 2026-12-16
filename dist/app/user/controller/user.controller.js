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
exports.UserController = void 0;
const user_service_1 = require("../service/user.service");
const friend_service_1 = require("../service/friend.service");
const friendRequest_service_1 = require("../service/friendRequest.service");
const block_service_1 = require("../service/block.service");
const tsyringe_1 = require("tsyringe");
const tokens_1 = require("../../../lib/di/tokens");
let UserController = class UserController {
    userService;
    friendService;
    friendRequestService;
    blockService;
    constructor(userService, friendService, friendRequestService, blockService) {
        this.userService = userService;
        this.friendService = friendService;
        this.friendRequestService = friendRequestService;
        this.blockService = blockService;
    }
    uploadProfilePicture = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            await this.userService.uploadProfilePicture(req.file, userId);
            res.json({ message: "ProfilePicture upload successfully", success: true });
        }
        catch (error) {
            next(error);
        }
    };
    generatePresigneUrl = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const { fileName, contentType } = req.body;
            const url = await this.userService.generatePresigneUrl({ mimetype: contentType, originalname: fileName }, userId);
            res.json({ message: "ok", success: true, data: { url } });
        }
        catch (error) {
            next(error);
        }
    };
    deletProfilePicture = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            await this.userService.deletProfilePicture(userId);
            res.json({ message: "ProfilePicture delete successfully", success: true });
        }
        catch (error) {
            next(error);
        }
    };
    getMyProfile = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const user = await this.userService.getMyProfile(userId);
            res.status(200).json({ message: "Profile retrieved successfully", success: true, data: user });
        }
        catch (error) {
            next(error);
        }
    };
    getUserProfile = async (req, res, next) => {
        try {
            const currentUserId = req.user?.id;
            const { userId } = req.params;
            const user = await this.userService.getUserProfile(userId, currentUserId);
            res.status(200).json({ message: "User profile retrieved successfully", success: true, data: user });
        }
        catch (error) {
            next(error);
        }
    };
    updateProfile = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const updatedUser = await this.userService.updateProfile(userId, req.body);
            res.status(200).json({ message: "Profile updated successfully", success: true, data: updatedUser });
        }
        catch (error) {
            next(error);
        }
    };
    sendFriendRequest = async (req, res, next) => {
        try {
            const currentUserId = req.user?.id;
            const { userId } = req.body;
            const request = await this.friendRequestService.sendFriendRequest(currentUserId, userId);
            res.status(201).json({ message: "Friend request sent successfully", success: true, data: request });
        }
        catch (error) {
            next(error);
        }
    };
    acceptFriendRequest = async (req, res, next) => {
        try {
            const currentUserId = req.user?.id;
            const { requestId } = req.params;
            await this.friendRequestService.acceptFriendRequest(currentUserId, requestId);
            res.status(200).json({ message: "Friend request accepted successfully", success: true });
        }
        catch (error) {
            next(error);
        }
    };
    rejectFriendRequest = async (req, res, next) => {
        try {
            const currentUserId = req.user?.id;
            const { requestId } = req.params;
            await this.friendRequestService.rejectFriendRequest(currentUserId, requestId);
            res.status(200).json({ message: "Friend request rejected successfully", success: true });
        }
        catch (error) {
            next(error);
        }
    };
    unfriendUser = async (req, res, next) => {
        try {
            const currentUserId = req.user?.id;
            const { userId } = req.params;
            await this.friendService.unfriendUser(currentUserId, userId);
            res.status(200).json({ message: "User unfriended successfully", success: true });
        }
        catch (error) {
            next(error);
        }
    };
    blockUser = async (req, res, next) => {
        try {
            const currentUserId = req.user?.id;
            const { targetUserId } = req.body;
            await this.blockService.blockUser(currentUserId, targetUserId);
            res.status(200).json({ message: "User blocked successfully", success: true });
        }
        catch (error) {
            next(error);
        }
    };
    unblockUser = async (req, res, next) => {
        try {
            const currentUserId = req.user?.id;
            const { userId } = req.params;
            await this.blockService.unblockUser(currentUserId, userId);
            res.status(200).json({ message: "User unblocked successfully", success: true });
        }
        catch (error) {
            next(error);
        }
    };
    getFriends = async (req, res, next) => {
        try {
            const userId = req.params.userId || req.user?.id;
            const friends = await this.friendService.getFriends(userId);
            res.status(200).json({ message: "Friends retrieved successfully", success: true, data: friends });
        }
        catch (error) {
            next(error);
        }
    };
    getFriendRequests = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const requests = await this.friendRequestService.getFriendRequests(userId);
            res.status(200).json({ message: "Friend requests retrieved successfully", success: true, data: requests });
        }
        catch (error) {
            next(error);
        }
    };
    creatGroup = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const group = await this.userService.creatGroup(userId, req.body);
            res.json({ message: 'group created successfully', success: true, data: group });
        }
        catch (error) {
            next(error);
        }
    };
    getMyGroup = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const group = await this.userService.getMyGroups(userId);
            res.json({ message: 'ok', success: true, data: group });
        }
        catch (error) {
            next(error);
        }
    };
    getPrivateMessages = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const friendId = req.params.friendId;
            const messages = await this.userService.getPrivateMessages(userId, friendId);
            res.json({ message: 'OK', success: true, data: { messages } });
        }
        catch (error) {
            next(error);
        }
    };
    getGroupMessages = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            const groupId = req.params.groupId;
            const messages = await this.userService.getGroupMessages(userId, groupId);
            res.json({ message: 'OK', success: true, data: { messages } });
        }
        catch (error) {
            next(error);
        }
    };
};
exports.UserController = UserController;
exports.UserController = UserController = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.UserService)),
    __param(1, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendService)),
    __param(2, (0, tsyringe_1.inject)(tokens_1.TOKENS.FriendRequestService)),
    __param(3, (0, tsyringe_1.inject)(tokens_1.TOKENS.BlockService)),
    __metadata("design:paramtypes", [user_service_1.UserService, friend_service_1.FriendService, friendRequest_service_1.FriendRequestService, block_service_1.BlockService])
], UserController);
