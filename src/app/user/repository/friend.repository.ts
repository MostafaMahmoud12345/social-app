import { Types } from "mongoose";
import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { IFriend } from "../interface/friend.interface";
import { Friend } from "../model/friend.model";

export class FriendRepository extends AbstractRepository<IFriend> {
    constructor() {
        super(Friend);
    }

  

    async deleteFriendship(userA: string, userB: string) {
        return await Friend.deleteOne({
            $or: [
                { userId: userA, friendId: userB },
                { userId: userB, friendId: userA },
            ],
        });
    }

    async getUserFriends(userId: string) {
        return await Friend.find({
            $or: [{ userId }, { friendId: userId }],
        })
            .populate("userId", "userName profilePicturePath bio")
            .populate("friendId", "userName profilePicturePath bio");
    }

    

    async countUserFriends(userId: string): Promise<number> {
        return await Friend.countDocuments({
            $or: [{ userId }, { friendId: userId }],
        });
    }
}

export default new FriendRepository();
