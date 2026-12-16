"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPostResolver = exports.postService = void 0;
const tokens_1 = require("../../../lib/di/tokens");
const container_1 = __importDefault(require("../../../lib/di/container"));
const authGuard_1 = require("../../../lib/auth/authGuard");
exports.postService = container_1.default.resolve(tokens_1.TOKENS.PostService);
const createPostResolver = async function (_parent, args, context) {
    try {
        const payloud = (0, authGuard_1.graphQlAuthGuard)(context);
        const post = await exports.postService.createPost(args, payloud.id);
        return { message: 'post created seccessfully', success: true, data: post };
    }
    catch (error) {
        throw error;
    }
};
exports.createPostResolver = createPostResolver;
