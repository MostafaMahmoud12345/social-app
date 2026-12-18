import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { assertValidObjectId } from "../../../lib/utils/validation";
import { GraphQLContext, requireGraphQLAuth, toGraphQLError } from "../../../graphql/graphql.context";
import { CreatePostDto, UpdatePostDto } from "../dto/post.dto";
import { PostService } from "../service/post.service";

export const postService = container.resolve<PostService>(TOKENS.PostService);

export const postResolver = async (
    _parent: unknown,
    args: { id: string },
    context: GraphQLContext
) => {
    try {
        requireGraphQLAuth(context);
        const postId = assertValidObjectId(args.id, "post id");
        return await postService.getSinglePost(postId);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const myPostsResolver = async (
    _parent: unknown,
    _args: Record<string, never>,
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const validUserId = assertValidObjectId(userId, "userId");
        return await postService.getAllMyPosts(validUserId);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const feedResolver = async (
    _parent: unknown,
    args: { input?: { page?: number; limit?: number } },
    context: GraphQLContext
) => {
    try {
        requireGraphQLAuth(context);
        const page = args.input?.page ?? 1;
        const limit = args.input?.limit ?? 10;
        return await postService.getFeed(page, limit);
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const createPostResolver = async (
    _parent: unknown,
    args: { input: CreatePostDto },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const post = await postService.createPost(args.input, userId);
        return {
            message: "Post created successfully",
            success: true,
            data: post,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const updatePostResolver = async (
    _parent: unknown,
    args: { id: string; input: UpdatePostDto },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        const post = await postService.updatePost(args.id, args.input, userId);
        return {
            message: "Post updated successfully",
            success: true,
            data: post,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};

export const deletePostResolver = async (
    _parent: unknown,
    args: { id: string },
    context: GraphQLContext
) => {
    try {
        const { userId } = requireGraphQLAuth(context);
        await postService.deletePost(args.id, userId);
        return {
            success: true,
            message: "Post deleted successfully",
            deletedCount: 1,
        };
    } catch (error) {
        throw toGraphQLError(error);
    }
};
