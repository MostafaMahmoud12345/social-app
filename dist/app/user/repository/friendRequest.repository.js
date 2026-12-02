"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestRepository = void 0;
const abstract_repository_1 = require("../../../lib/abstract.repository/abstract.repository");
const friendRequest_model_1 = require("../model/friendRequest.model");
class FriendRequestRepository extends abstract_repository_1.AbstractRepository {
    constructor() {
        super(friendRequest_model_1.FriendRequest);
    }
    // async deleteBetween(userA: string, userB: string) {
    //     return await FriendRequest.deleteMany({
    //         $or: [
    //             { senderId: userA, receiverId: userB },
    //             { senderId: userB, receiverId: userA },
    //         ],
    //     });
    // }
    async getReceivedRequests(receiverId) {
        return await friendRequest_model_1.FriendRequest.find({ receiverId })
            .populate("senderId", "userName profilePicturePath bio")
            .sort({ createdAt: -1 });
    }
}
exports.FriendRequestRepository = FriendRequestRepository;
exports.default = new FriendRequestRepository();
