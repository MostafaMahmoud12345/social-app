import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { FriendRepository } from "../repository/friend.repository";
import { UserRepository } from "../repository/user.repository";
import { notFriends, userNotExist } from "../errors";
import { IcacheProvider } from '../../../pkg/cache/cache.interface';


@injectable()
export class FriendService {
    constructor(
        @inject(TOKENS.FriendRepository) private readonly friendRepository: FriendRepository,
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider:IcacheProvider
        
    ) {}

    getFriends = async (userId: string) => {
        const user = await this.userRepository.findByIdSafe(userId);
        if (!user) throw userNotExist;

        const friendships = await this.friendRepository.getUserFriends(userId);
        return friendships.map((f: any) =>
            f.userId._id.toString() === userId ? f.friendId : f.userId
        );
    };

    unfriendUser = async (currentUserId: string, targetUserId: string) => {
        const targetUser = await this.userRepository.findByIdSafe(targetUserId);
        if (!targetUser) throw userNotExist;
        const key =`friends : ${currentUserId}`

        const existingFriendship = await this.cacheProvider.sIsMember(key,targetUserId);
        if (!existingFriendship) throw notFriends;

        await this.friendRepository.deleteFriendship(currentUserId, targetUserId);
        await this.cacheProvider.sRem(`friends : ${currentUserId}`, targetUserId);
        await this.cacheProvider.sRem(`friends : ${targetUserId}`, currentUserId);
    };
}
