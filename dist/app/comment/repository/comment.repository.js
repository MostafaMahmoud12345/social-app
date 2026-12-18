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
exports.CommentRepository = void 0;
const mongoose_1 = require("mongoose");
const tsyringe_1 = require("tsyringe");
const abstract_repository_1 = require("../../../lib/abstract.repository/abstract.repository");
const comment_model_1 = require("../model/comment.model");
let CommentRepository = class CommentRepository extends abstract_repository_1.AbstractRepository {
    constructor() {
        super(comment_model_1.Comment);
    }
    async findAllByPost(postId) {
        return await this.model
            .find({ postId: new mongoose_1.Types.ObjectId(postId) })
            .sort({ createdAt: -1 });
    }
    async findMainCommentsByPost(postId) {
        return await this.model
            .find({
            postId: new mongoose_1.Types.ObjectId(postId),
            parentId: null,
        })
            .sort({ createdAt: -1 })
            .populate("userId", "userName profilePicturePath");
    }
    async findRepliesByParent(parentId) {
        return await this.model
            .find({
            parentId: new mongoose_1.Types.ObjectId(parentId),
        })
            .sort({ createdAt: 1 })
            .populate("userId", "userName profilePicturePath");
    }
    async findRepliesByParentIds(parentIds) {
        if (parentIds.length === 0)
            return [];
        return await this.model
            .find({
            parentId: { $in: parentIds },
        })
            .sort({ createdAt: 1 })
            .populate("userId", "userName profilePicturePath");
    }
    async findReplyIdsByParentIds(parentIds) {
        if (parentIds.length === 0)
            return [];
        const docs = await this.model
            .find({ parentId: { $in: parentIds } })
            .select("_id")
            .lean();
        return docs.map((doc) => doc._id);
    }
    async deleteManyByIds(commentIds) {
        if (commentIds.length === 0) {
            return { acknowledged: true, deletedCount: 0 };
        }
        return await this.deleteMany({ _id: { $in: commentIds } });
    }
};
exports.CommentRepository = CommentRepository;
exports.CommentRepository = CommentRepository = __decorate([
    (0, tsyringe_1.injectable)(),
    __metadata("design:paramtypes", [])
], CommentRepository);
exports.default = new CommentRepository();
