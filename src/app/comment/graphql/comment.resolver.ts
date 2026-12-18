import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { assertValidObjectId } from "../../../lib/utils/validation";
import { GraphQLContext, requireGraphQLAuth, toGraphQLError } from "../../../graphql/graphql.context";
import { CommentService } from "../service/comment.service";
import { CommentRepository } from "../repository/comment.repository";
import { PostRepository } from "../../post/repository/post.repository";
import { postNotFound } from "../../post/errors";
import { Types } from "mongoose";

const commentService = container.resolve<CommentService>(TOKENS.CommentService);
const commentRepository = container.resolve<CommentRepository>(TOKENS.CommentRepository);
const postRepository = container.resolve<PostRepository>(TOKENS.PostRepository);

export const postCommentsResolver = async (
    _parent: unknown,
    args: { postId: string },
    context: GraphQLContext
) => {
    try {
        requireGraphQLAuth(context);
        const validPostId = assertValidObjectId(args.postId, "postId");
        const post = await postRepository.getOne({ _id: new Types.ObjectId(validPostId) });
        if (!post) throw postNotFound;

        return await commentRepository.findMainCommentsByPost(validPostId);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const commentResolver = async (
    _parent: unknown,
    args: { id: string },
    context: GraphQLContext
) => {
    try {
        requireGraphQLAuth(context);
        return await commentService.getSingleComment(args.id);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const createCommentResolver = async (
    _parent: unknown,
    args: { input: { postId: string; content: string; parentId?: string | null } },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const comment = await commentService.createComment(
            args.input.postId,
            { content: args.input.content, parentId: args.input.parentId ?? null },
            userId
        );
        return {
            success: true,
            message: "Comment created successfully",
            data: comment,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const updateCommentResolver = async (
    _parent: unknown,
    args: { id: string; input: { content: string } },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const comment = await commentService.updateComment(args.id, args.input, userId);
        return {
            success: true,
            message: "Comment updated successfully",
            data: comment,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const deleteCommentResolver = async (
    _parent: unknown,
    args: { id: string },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const { deletedCount } = await commentService.deleteComment(args.id, userId);
        return {
            success: true,
            message: "Comment deleted successfully",
            deletedCount,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};
