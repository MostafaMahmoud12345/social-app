import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { IFriendRequest } from "../interface/friendRequest.interface";
import { FriendRequest } from "../model/friendRequest.model";

export class FriendRequestRepository extends AbstractRepository<IFriendRequest> {
    constructor() {
        super(FriendRequest);
    }

   

    // async deleteBetween(userA: string, userB: string) {
    //     return await FriendRequest.deleteMany({
    //         $or: [
    //             { senderId: userA, receiverId: userB },
    //             { senderId: userB, receiverId: userA },
    //         ],
    //     });
    // }

    async getReceivedRequests(receiverId: string) {
        return await FriendRequest.find({ receiverId })
            .populate("senderId", "userName profilePicturePath bio")
            .sort({ createdAt: -1 });
    }
}

export default new FriendRequestRepository();
