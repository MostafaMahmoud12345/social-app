import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { AppError } from "../../../lib/error/error";
import { assertNonEmptyString, assertValidObjectId } from "../../../lib/utils/validation";
import { GraphQLContext, requireGraphQLAuth, toGraphQLError } from "../../../graphql/graphql.context";
import { UpdateProfileDto } from "../dto/user.dto";
import { UserRepository } from "../repository/user.repository";
import { MessageRepository } from "../repository/message.repository";
import { GroupRepository } from "../repository/group.repository";
import { UserService } from "../service/user.service";
import { userNotExist } from "../errors";

const userService = container.resolve<UserService>(TOKENS.UserService);
const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);
const messageRepository = container.resolve<MessageRepository>(TOKENS.MessageRepository);
const groupRepository = container.resolve<GroupRepository>(TOKENS.GroupRepository);

export const meResolver = async (_parent: unknown, _args: Record<string, never>, context: GraphQLContext) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const validUserId = assertValidObjectId(userId, "userId");
        const user = await userRepository.findByIdSafe(validUserId);
        if (!user) throw userNotExist;
        return user;
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const userResolver = async (
    _parent: unknown,
    args: { id: string },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const targetUserId = assertValidObjectId(args.id, "user id");
        return await userService.getUserProfile(targetUserId, userId);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const updateProfileResolver = async (
    _parent: unknown,
    args: { input: UpdateProfileDto },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const validUserId = assertValidObjectId(userId, "userId");

        const sanitizedInput: UpdateProfileDto = {};
        if (args.input.userName !== undefined) {
            sanitizedInput.userName = assertNonEmptyString(args.input.userName, "userName", {
                minLength: 3,
                maxLength: 30,
            });
        }
        if (args.input.bio !== undefined) {
            if (typeof args.input.bio !== "string" || args.input.bio.length > 200) {
                throw new AppError("bio must be a string up to 200 characters", 400);
            }
            sanitizedInput.bio = args.input.bio.trim();
        }
        if (args.input.phoneNumber !== undefined) {
            sanitizedInput.phoneNumber = assertNonEmptyString(args.input.phoneNumber, "phoneNumber", {
                minLength: 5,
                maxLength: 20,
            });
        }
        if (args.input.gender !== undefined) {
            sanitizedInput.gender = args.input.gender;
        }
        if (Object.keys(sanitizedInput).length === 0) {
            throw new AppError("At least one profile field is required", 400);
        }

        const updatedUser = await userService.updateProfile(validUserId, sanitizedInput);
        return {
            success: true,
            message: "Profile updated successfully",
            data: updatedUser,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const myGroupsResolver = async (
    _parent: unknown,
    _args: Record<string, never>,
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const validUserId = assertValidObjectId(userId, "userId");
        return await userService.getMyGroups(validUserId);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const messageHistoryResolver = async (
    _parent: unknown,
    args: { input: { friendId: string } },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const validUserId = assertValidObjectId(userId, "userId");
        const validFriendId = assertValidObjectId(args.input.friendId, "friendId");

        return await messageRepository.findPrivateConversation(validUserId, validFriendId);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const groupMessageHistoryResolver = async (
    _parent: unknown,
    args: { input: { groupId: string } },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const validUserId = assertValidObjectId(userId, "userId");
        const validGroupId = assertValidObjectId(args.input.groupId, "groupId");

        const group = await groupRepository.getOne({
            _id: validGroupId,
            users: { $in: [validUserId] },
        });
        if (!group) {
            throw new AppError("Group not found or you are not a member", 403);
        }

        return await messageRepository.findGroupConversation(validGroupId);
    } catch (error) {
        throw toGraphQLError(error);
    }
};
