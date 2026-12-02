"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRepository = void 0;
const abstract_repository_1 = require("../../../lib/abstract.repository/abstract.repository");
const friend_model_1 = require("../model/friend.model");
class FriendRepository extends abstract_repository_1.AbstractRepository {
    constructor() {
        super(friend_model_1.Friend);
    }
    async deleteFriendship(userA, userB) {
        return await friend_model_1.Friend.deleteOne({
            $or: [
                { userId: userA, friendId: userB },
                { userId: userB, friendId: userA },
            ],
        });
    }
    async getUserFriends(userId) {
        return await friend_model_1.Friend.find({
            $or: [{ userId }, { friendId: userId }],
        })
            .populate("userId", "userName profilePicturePath bio")
            .populate("friendId", "userName profilePicturePath bio");
    }
    async countUserFriends(userId) {
        return await friend_model_1.Friend.countDocuments({
            $or: [{ userId }, { friendId: userId }],
        });
    }
}
exports.FriendRepository = FriendRepository;
exports.default = new FriendRepository();
