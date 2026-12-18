import { AppError } from "../../lib/error/error";

export const commentNotFound       = new AppError("Comment not found", 404);
export const parentCommentNotFound = new AppError("Parent comment not found", 404);
export const invalidParentComment  = new AppError("Parent comment does not belong to this post", 400);
export const notCommentOwner       = new AppError("You are not allowed to perform this action", 403);
