import container from '../../lib/di/container';
import { Router } from "express";
import { uploadSingle } from "../../lib/media/multer";
import { authGuard } from "../../lib/auth/authGuard";
import { UserController } from './controller/user.controller';
import { TOKENS } from '../../lib/di/tokens';

const userController = container.resolve<UserController>(TOKENS.UserController);
export const userRouter = Router();

userRouter.use(authGuard);

userRouter.post('/upload-profile-picture', uploadSingle('pp'), userController.uploadProfilePicture);
userRouter.post('/generate-presigne-url', userController.generatePresigneUrl);
userRouter.delete('/delete-profile-picture' ,userController.deletProfilePicture);

userRouter.get('/me', userController.getMyProfile);
userRouter.patch('/me', userController.updateProfile);

userRouter.get('/friends', userController.getFriends);
userRouter.get('/friend-requests', userController.getFriendRequests);
userRouter.post('/accept-friend-requests/:requestId', userController.acceptFriendRequest);
userRouter.post('/reject-friend-requests/:requestId', userController.rejectFriendRequest);

userRouter.get('/groups',userController.getMyGroup)

userRouter.get('/:userId', userController.getUserProfile);
userRouter.post('/send-friend-request', userController.sendFriendRequest);
userRouter.delete('/:userId/unfriend', userController.unfriendUser);
userRouter.get('/:userId/friends', userController.getFriends);
userRouter.post('/block-user', userController.blockUser);
userRouter.delete('/:userId/unblock', userController.unblockUser);
userRouter.post('/group',userController.creatGroup)
userRouter.get('/messages/private/:friendId', authGuard, userController.getPrivateMessages);
userRouter.get('/messages/group/:groupId', authGuard, userController.getGroupMessages);
