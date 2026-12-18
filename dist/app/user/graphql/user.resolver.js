"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupMessageHistoryResolver = exports.messageHistoryResolver = exports.myGroupsResolver = exports.updateProfileResolver = exports.userResolver = exports.meResolver = void 0;
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const error_1 = require("../../../lib/error/error");
const validation_1 = require("../../../lib/utils/validation");
const graphql_context_1 = require("../../../graphql/graphql.context");
const errors_1 = require("../errors");
const userService = container_1.default.resolve(tokens_1.TOKENS.UserService);
const userRepository = container_1.default.resolve(tokens_1.TOKENS.UserRepository);
const messageRepository = container_1.default.resolve(tokens_1.TOKENS.MessageRepository);
const groupRepository = container_1.default.resolve(tokens_1.TOKENS.GroupRepository);
const meResolver = async (_parent, _args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const user = await userRepository.findByIdSafe(validUserId);
        if (!user)
            throw errors_1.userNotExist;
        return user;
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.meResolver = meResolver;
const userResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const targetUserId = (0, validation_1.assertValidObjectId)(args.id, "user id");
        return await userService.getUserProfile(targetUserId, userId);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.userResolver = userResolver;
const updateProfileResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const sanitizedInput = {};
        if (args.input.userName !== undefined) {
            sanitizedInput.userName = (0, validation_1.assertNonEmptyString)(args.input.userName, "userName", {
                minLength: 3,
                maxLength: 30,
            });
        }
        if (args.input.bio !== undefined) {
            if (typeof args.input.bio !== "string" || args.input.bio.length > 200) {
                throw new error_1.AppError("bio must be a string up to 200 characters", 400);
            }
            sanitizedInput.bio = args.input.bio.trim();
        }
        if (args.input.phoneNumber !== undefined) {
            sanitizedInput.phoneNumber = (0, validation_1.assertNonEmptyString)(args.input.phoneNumber, "phoneNumber", {
                minLength: 5,
                maxLength: 20,
            });
        }
        if (args.input.gender !== undefined) {
            sanitizedInput.gender = args.input.gender;
        }
        if (Object.keys(sanitizedInput).length === 0) {
            throw new error_1.AppError("At least one profile field is required", 400);
        }
        const updatedUser = await userService.updateProfile(validUserId, sanitizedInput);
        return {
            success: true,
            message: "Profile updated successfully",
            data: updatedUser,
        };
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.updateProfileResolver = updateProfileResolver;
const myGroupsResolver = async (_parent, _args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        return await userService.getMyGroups(validUserId);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.myGroupsResolver = myGroupsResolver;
const messageHistoryResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const validFriendId = (0, validation_1.assertValidObjectId)(args.input.friendId, "friendId");
        return await messageRepository.findPrivateConversation(validUserId, validFriendId);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.messageHistoryResolver = messageHistoryResolver;
const groupMessageHistoryResolver = async (_parent, args, context) => {
    try {
        const { userId } = (0, graphql_context_1.requireGraphQLAuth)(context);
        const validUserId = (0, validation_1.assertValidObjectId)(userId, "userId");
        const validGroupId = (0, validation_1.assertValidObjectId)(args.input.groupId, "groupId");
        const group = await groupRepository.getOne({
            _id: validGroupId,
            users: { $in: [validUserId] },
        });
        if (!group) {
            throw new error_1.AppError("Group not found or you are not a member", 403);
        }
        return await messageRepository.findGroupConversation(validGroupId);
    }
    catch (error) {
        throw (0, graphql_context_1.toGraphQLError)(error);
    }
};
exports.groupMessageHistoryResolver = groupMessageHistoryResolver;
