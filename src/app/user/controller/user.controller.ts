import { NextFunction, Request, Response } from "express";
import { UserService } from "../service/user.service";
import { FriendService } from "../service/friend.service";
import { FriendRequestService } from "../service/friendRequest.service";
import { BlockService } from "../service/block.service";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";

@injectable()
export class UserController {
    constructor(
        @inject(TOKENS.UserService) private readonly userService: UserService,
        @inject(TOKENS.FriendService) private readonly friendService: FriendService,
        @inject(TOKENS.FriendRequestService) private readonly friendRequestService: FriendRequestService,
        @inject(TOKENS.BlockService) private readonly blockService: BlockService
    ) {}

    uploadProfilePicture = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id as string;
            await this.userService.uploadProfilePicture(req.file as Express.Multer.File, userId);
            res.json({ message: "ProfilePicture upload successfully", success: true });
        } catch (error) {
            next(error);
        }
    };

    generatePresigneUrl = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id as string;
            const { fileName, contentType } = req.body;
            const url = await this.userService.generatePresigneUrl(
                { mimetype: contentType, originalname: fileName },
                userId
            );
            res.json({ message: "ok", success: true, data: { url } });
        } catch (error) {
            next(error);
        }
    };

    deletProfilePicture = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id as string;
            await this.userService.deletProfilePicture(userId);
            res.json({ message: "ProfilePicture delete successfully", success: true });
        } catch (error) {
            next(error);
        }
    };

    getMyProfile = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id as string;
            const user = await this.userService.getMyProfile(userId);
            res.status(200).json({ message: "Profile retrieved successfully", success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    getUserProfile = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currentUserId = req.user?.id as string;
            const { userId } = req.params;
            const user = await this.userService.getUserProfile(userId as string, currentUserId);
            res.status(200).json({ message: "User profile retrieved successfully", success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    updateProfile = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id as string;
            const updatedUser = await this.userService.updateProfile(userId, req.body);
            res.status(200).json({ message: "Profile updated successfully", success: true, data: updatedUser });
        } catch (error) {
            next(error);
        }
    };

    sendFriendRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currentUserId = req.user?.id as string;
            const { userId } = req.body;
            const request = await this.friendRequestService.sendFriendRequest(currentUserId, userId as string);
            res.status(201).json({ message: "Friend request sent successfully", success: true, data: request });
        } catch (error) {
            next(error);
        }
    };

    acceptFriendRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currentUserId = req.user?.id;
            const { requestId } = req.params;
            await this.friendRequestService.acceptFriendRequest(currentUserId as string, requestId as string);
            res.status(200).json({ message: "Friend request accepted successfully", success: true });
        } catch (error) {
            next(error);
        }
    };

    rejectFriendRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currentUserId = req.user?.id  ;
            const { requestId } = req.params;
            await this.friendRequestService.rejectFriendRequest(currentUserId as string, requestId as string);
            res.status(200).json({ message: "Friend request rejected successfully", success: true });
        } catch (error) {
            next(error);
        }
    };

    unfriendUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currentUserId = req.user?.id as string;
            const { userId } = req.params;
            await this.friendService.unfriendUser(currentUserId, userId as string);
            res.status(200).json({ message: "User unfriended successfully", success: true });
        } catch (error) {
            next(error);
        }
    };

    blockUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currentUserId = req.user?.id ;
            const { targetUserId } = req.body;
            await this.blockService.blockUser(currentUserId as string, targetUserId as string);
            res.status(200).json({ message: "User blocked successfully", success: true });
        } catch (error) {
            next(error);
        }
    };

    unblockUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currentUserId = req.user?.id as string;
            const { userId } = req.params;
            await this.blockService.unblockUser(currentUserId, userId as string);
            res.status(200).json({ message: "User unblocked successfully", success: true });
        } catch (error) {
            next(error);
        }
    };

    getFriends = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.params.userId || (req.user?.id as string);
            const friends = await this.friendService.getFriends(userId as string);
            res.status(200).json({ message: "Friends retrieved successfully", success: true, data: friends });
        } catch (error) {
            next(error);
        }
    };

    getFriendRequests = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id as string;
            const requests = await this.friendRequestService.getFriendRequests(userId);
            res.status(200).json({ message: "Friend requests retrieved successfully", success: true, data: requests });
        } catch (error) {
            next(error);
        }
    };
    creatGroup=async(req: Request, res: Response, next: NextFunction) =>{
        try {
            const userId = req.user?.id as string;
          const group = await this.userService.creatGroup(userId,req.body);
          res.json({message:'group created successfully',success:true,data:group})
        } catch (error) {
            next(error)
        }
    }
    getMyGroup=async(req: Request, res: Response, next: NextFunction) =>{
        try {
            const userId = req.user?.id as string;
          const group = await this.userService.getMyGroups(userId);
          res.json({message:'ok',success:true,data:group})
        } catch (error) {
            next(error);
        }
    }
    getPrivateMessages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      const friendId = req.params.friendId;
      const messages = await this.userService.getPrivateMessages(userId as string, friendId as string);
      res.json({ message: 'OK', success: true, data: { messages } });
    } catch (error) {
      next(error);
    }
  };

  getGroupMessages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      const groupId = req.params.groupId;
      const messages = await this.userService.getGroupMessages(userId as string, groupId as string);
      res.json({ message: 'OK', success: true, data: { messages } });
    } catch (error) {
      next(error);
    }
  };
}
