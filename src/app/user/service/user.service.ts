import fs from "node:fs";
import { inject, injectable } from "tsyringe";
import { UserRepository } from "../repository/user.repository";
import { FriendRepository } from "../repository/friend.repository";
import { BlockRepository } from "../repository/block.repository";
import { IcloudProvider } from "../../../pkg/cloud/cloud.interface";
import { AppError } from "../../../lib/error/error";
import { TOKENS } from "../../../lib/di/tokens";
import { UpdateProfileDto } from "../dto/user.dto";
import { userBlocked, userNotExist } from "../errors";
import { IcacheProvider } from "../../../pkg/cache/cache.interface";

@injectable()
export class UserService {
    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.FriendRepository) private readonly friendRepository: FriendRepository,
        @inject(TOKENS.BlockRepository) private readonly blockRepository: BlockRepository,
        @inject(TOKENS.CloudProvider) private readonly cloudProvider: IcloudProvider,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider:IcacheProvider

    ) {}

    uploadProfilePicture = async (file: Express.Multer.File, userId: string) => {
        if (!file) throw new AppError("Profile picture file is required", 400);
        file.buffer = fs.readFileSync(file.path);
        const key = await this.cloudProvider.uploudFile(file, `users/${userId}`);
        await this.userRepository.update({ _id: userId }, { profilePicturePath: key });
    };

    generatePresigneUrl = async (file: Partial<Express.Multer.File>, userId: string) => {
        return await this.cloudProvider.generatePresigneUrl(file, `users/${userId}`);
    };

    deletProfilePicture = async (userId: string) => {
        const user = await this.userRepository.getOne({ _id: userId });
        if (!user?.profilePicturePath) {
            throw new AppError("profile picture not found", 404);
        }
        await this.cloudProvider.deleteFile(user.profilePicturePath);
        await this.userRepository.update({ _id: userId }, { $unset: { profilePicturePath: "" } });
    };

    getMyProfile = async (userId: string) => {
        const user = await this.userRepository.findByIdSafe(userId);
        if (!user) throw userNotExist;
        return user;
    };

    getUserProfile = async (targetUserId: string, currentUserId: string) => {
        const targetUser = await this.userRepository.findByIdSafe(targetUserId);
        if (!targetUser) throw userNotExist;

        const isBlocked = await this.blockRepository.getOne({$or:
            [{blockerId:currentUserId, blockedId:targetUserId},
            {blockerId:targetUserId, blockedId:currentUserId}]});
        if (isBlocked) throw userBlocked;

        const isOwner = targetUser._id.toString() === currentUserId;
        const key =`friends : ${currentUserId}`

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

    updateProfile = async (userId: string, dto: UpdateProfileDto) => {
        const updatedUser = await this.userRepository.update(
            { _id: userId, isDeleted: false },
            {
                ...(dto.userName !== undefined && { userName: dto.userName }),
                ...(dto.bio !== undefined && { bio: dto.bio }),
                ...(dto.phoneNumber !== undefined && { phoneNumber: dto.phoneNumber }),
                ...(dto.gender !== undefined && { gender: dto.gender }),
            },
            { new: true, select: "-password" }
        );
        if (!updatedUser) throw userNotExist;
        return updatedUser;
    };
}
