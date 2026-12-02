import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { FriendRequestRepository } from "../repository/friendRequest.repository";
import { FriendRepository } from "../repository/friend.repository";
import { BlockRepository } from "../repository/block.repository";
import { UserRepository } from "../repository/user.repository";
import {
    alreadyFriends,
    cannotSendRequestToSelf,
    friendRequestAlreadySent,
    friendRequestNotFound,
    userBlocked,
    userNotExist,
} from "../errors";
import { IcacheProvider } from '../../../pkg/cache/cache.interface';
import { AppError } from '../../../lib/error/error';

@injectable()
export class FriendRequestService {
    constructor(
        @inject(TOKENS.FriendRequestRepository) private readonly friendRequestRepository: FriendRequestRepository,
        @inject(TOKENS.FriendRepository) private readonly friendRepository: FriendRepository,
        @inject(TOKENS.BlockRepository) private readonly blockRepository: BlockRepository,
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider:IcacheProvider
    ) {}


    sendFriendRequest = async (currentUserId: string, targetUserId: string) => {
        const key=`friends : ${currentUserId}`;
        if (currentUserId === targetUserId) throw cannotSendRequestToSelf;

        const targetUser = await this.userRepository.getOne({_id:targetUserId});
        if (!targetUser) throw userNotExist;
        
       const isFreinds= await this.cacheProvider.sIsMember(key,targetUserId)
       if(isFreinds)throw alreadyFriends

        const isBlocked = await this.blockRepository.getOne({
            $or:
            [{blockerId:currentUserId, blockedId:targetUserId},
            {blockerId:targetUserId, blockedId:currentUserId}]});
        if (isBlocked) throw userBlocked;

        const existingRequest = await this.friendRequestRepository.getOne({
            $or:
            [{senderId:currentUserId, receiverId:targetUserId},
            {senderId:targetUserId, receiverId:currentUserId}]});;
        if (existingRequest) throw friendRequestAlreadySent;

        return await this.friendRequestRepository.create({
            senderId: currentUserId ,
            receiverId: targetUserId ,
        });
    };

    acceptFriendRequest = async (currentUserId: string, requestId: string) => {
        const request = await this.friendRequestRepository.getOne({_id:requestId});
        if (!request) throw friendRequestNotFound;
        if (request.receiverId.toString()!==currentUserId) throw new AppError('not allow to accept this request',403)
        await this.friendRepository.create({
            userId: currentUserId,
            friendId: request.senderId,
        });
        const key1 =`friends : ${currentUserId}`
        const key2 =`friends : ${request.senderId.toString()}`
        await this.cacheProvider.sAdd(key1,request.senderId.toString())
        await this.cacheProvider.sAdd(key2,currentUserId)

        await this.friendRequestRepository.delete({_id:requestId});
    };

    rejectFriendRequest = async (currentUserId: string, requestId: string) => {
        const request = await this.friendRequestRepository.getOne({_id:requestId});
        if (!request) throw friendRequestNotFound;
        if (request.receiverId.toString()!==currentUserId) throw new AppError('not allow to reject this request',403)

        const key1 =`friends : ${currentUserId}`
        const key2 =`friends : ${request.senderId.toString()}`
        await this.cacheProvider.sRem(key1,request.senderId.toString())
        await this.cacheProvider.sRem(key2,currentUserId)
    await this.friendRequestRepository.delete({_id:requestId});

    };

    getFriendRequests = async (currentUserId: string) => {
        return await this.friendRequestRepository.getReceivedRequests(currentUserId);
    };
}
