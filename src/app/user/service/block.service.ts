import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { BlockRepository } from "../repository/block.repository";
import { FriendRepository } from "../repository/friend.repository";
import { FriendRequestRepository } from "../repository/friendRequest.repository";
import { UserRepository } from "../repository/user.repository";
import { alreadyBlocked, cannotBlockSelf, notBlocked, userNotExist } from "../errors";
import { IcacheProvider } from "../../../pkg/cache/cache.interface";

@injectable()
export class BlockService {
    constructor(
        @inject(TOKENS.BlockRepository) private readonly blockRepository: BlockRepository,
        @inject(TOKENS.FriendRepository) private readonly friendRepository: FriendRepository,
        @inject(TOKENS.FriendRequestRepository) private readonly friendRequestRepository: FriendRequestRepository,
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
         @inject(TOKENS.CacheProvider) private readonly cacheProvider:IcacheProvider

    ) {}

    blockUser = async (currentUserId: string, targetUserId: string) => {
        if (currentUserId === targetUserId) throw cannotBlockSelf;

        const targetUser = await this.userRepository.findByIdSafe(targetUserId);
        if (!targetUser) throw userNotExist;

        const existingBlock = await this.blockRepository.getOne({
            blockerId: currentUserId ,
            blockedId: targetUserId ,
        });
        if (existingBlock) throw alreadyBlocked;

        await this.blockRepository.create({blockerId:currentUserId,blockedId:targetUserId})
       await this.friendRepository.deleteFriendship(currentUserId, targetUserId);
       const keyfreind1 =`friends : ${currentUserId}`
        const keyfreind2=`friends : ${targetUserId}`
        await this.cacheProvider.sRem(keyfreind1,targetUserId)
        await this.cacheProvider.sRem(keyfreind2,currentUserId)
        const key1 =`blockUser : ${currentUserId}`
        const key2 =`blockUser : ${targetUserId}`
        await this.cacheProvider.sAdd(key1,targetUserId)
        await this.cacheProvider.sAdd(key2,currentUserId)
    };


    unblockUser = async (currentUserId: string, targetUserId: string) => {
        const existingBlock = await this.blockRepository.getOne({
            blockerId: currentUserId ,
            blockedId: targetUserId ,
        });
        if (!existingBlock) throw notBlocked;
        
        const key1 =`blockUser : ${currentUserId}`
        const key2 =`blockUser : ${targetUserId}`
        await this.cacheProvider.sRem(key1,targetUserId)
        await this.cacheProvider.sRem(key2,currentUserId)

        await this.blockRepository.delete({
            blockerId: currentUserId ,
            blockedId: targetUserId ,
        });
    };

    
}
