import { AppError } from "../../lib/error/error.js";

export const userNotExist = new AppError('User Not Exists.', 404);
export const userAlreadyExist = new AppError('User Already Exists.', 409);
export const userAlreadyVerified = new AppError('User Already Verified.', 400);
export const userNotVerified = new AppError('user Not Verified', 403);
export const cannotSendRequestToSelf = new AppError('You cannot send a friend request to yourself.', 400);
export const cannotBlockSelf = new AppError('You cannot block yourself.', 400);
export const userBlocked = new AppError('Action not allowed. User is blocked.', 403);
export const alreadyFriends = new AppError('You are already friends with this user.', 400);
export const notFriends = new AppError('You are not friends with this user.', 400);
export const friendRequestAlreadySent = new AppError('Friend request already sent.', 400);
export const friendRequestNotFound = new AppError('Friend request not found.', 404);
export const alreadyBlocked = new AppError('User is already blocked.', 400);
export const notBlocked = new AppError('User is not blocked.', 400);
