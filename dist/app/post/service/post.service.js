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
exports.PostService = void 0;
const tsyringe_1 = require("tsyringe");
const mongoose_1 = require("mongoose");
const tokens_1 = require("../../../lib/di/tokens");
const error_1 = require("../../../lib/error/error");
const validation_1 = require("../../../lib/utils/validation");
const post_repository_1 = require("../repository/post.repository");
const user_repository_1 = require("../../user/repository/user.repository");
const errors_1 = require("../errors");
let PostService = class PostService {
    postRepository;
    userRepository;
    constructor(postRepository, userRepository) {
        this.postRepository = postRepository;
        this.userRepository = userRepository;
    }
    createPost = async (dto, userId) => {
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const content = (0, validation_1.assertNonEmptyString)(dto?.content, "content", { minLength: 1, maxLength: 300 });
        const post = await this.postRepository.create({
            content,
            userId: new mongoose_1.Types.ObjectId(validUserId),
            allowComment: dto.allowComment ?? true,
            commentCount: 0,
            reactionCount: 0,
        });
        const user = await this.userRepository.findByIdSafe(validUserId);
        if (user) {
            post.user = user;
        }
        return post;
    };
    getAllMyPosts = async (userId) => {
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        return await this.postRepository.findAllByUser(validUserId);
    };
    getFeed = async (page = 1, limit = 10) => {
        if (!Number.isInteger(page) || page < 1) {
            throw new error_1.AppError("page must be an integer greater than or equal to 1", 400);
        }
        if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
            throw new error_1.AppError("limit must be an integer between 1 and 50", 400);
        }
        const skip = (page - 1) * limit;
        const [posts, total] = await Promise.all([
            this.postRepository.findFeed(skip, limit),
            this.postRepository.count({}),
        ]);
        return { posts, total, page, limit };
    };
    getSinglePost = async (postId) => {
        const validPostId = (0, validation_1.assertValidObjectId)(postId, "postId");
        const post = await this.postRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validPostId) });
        if (!post)
            throw errors_1.postNotFound;
        return post;
    };
    updatePost = async (postId, dto, userId) => {
        const validPostId = (0, validation_1.assertValidObjectId)(postId, "postId");
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const post = await this.postRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validPostId) });
        if (!post)
            throw errors_1.postNotFound;
        if (post.userId.toString() !== validUserId)
            throw errors_1.notPostOwner;
        const updatePayload = {};
        if (dto.content !== undefined) {
            updatePayload.content = (0, validation_1.assertNonEmptyString)(dto.content, "content", { minLength: 1, maxLength: 300 });
        }
        if (dto.allowComment !== undefined) {
            updatePayload.allowComment = dto.allowComment;
        }
        if (Object.keys(updatePayload).length === 0) {
            throw new error_1.AppError("At least one field (content or allowComment) is required", 400);
        }
        const updatedPost = await this.postRepository.update({ _id: new mongoose_1.Types.ObjectId(validPostId) }, updatePayload, { new: true });
        return updatedPost;
    };
    deletePost = async (postId, userId) => {
        const validPostId = (0, validation_1.assertValidObjectId)(postId, "postId");
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const post = await this.postRepository.getOne({ _id: new mongoose_1.Types.ObjectId(validPostId) });
        if (!post)
            throw errors_1.postNotFound;
        if (post.userId.toString() !== validUserId)
            throw errors_1.notPostOwner;
        await this.postRepository.delete({ _id: new mongoose_1.Types.ObjectId(validPostId) });
    };
};
exports.PostService = PostService;
exports.PostService = PostService = __decorate([
    (0, tsyringe_1.injectable)(),
    __param(0, (0, tsyringe_1.inject)(tokens_1.TOKENS.PostRepository)),
    __param(1, (0, tsyringe_1.inject)(tokens_1.TOKENS.UserRepository)),
    __metadata("design:paramtypes", [post_repository_1.PostRepository, user_repository_1.UserRepository])
], PostService);
