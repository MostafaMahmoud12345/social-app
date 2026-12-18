import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { TOKENS } from "../../../lib/di/tokens";
import { AppError } from "../../../lib/error/error";
import { assertNonEmptyString, assertValidObjectId } from "../../../lib/utils/validation";
import { PostRepository } from "../repository/post.repository";
import { UserRepository } from "../../user/repository/user.repository";
import { CreatePostDto, UpdatePostDto } from "../dto/post.dto";
import { postNotFound, notPostOwner } from "../errors";
import { IUser } from "../../user/interface/user.interface";

@injectable()
export class PostService {
    constructor(
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository
    ) {}

    createPost = async (dto: CreatePostDto, userId: string) => {
        const validUserId = assertValidObjectId(userId, "userId");
        const content = assertNonEmptyString(dto?.content, "content", { minLength: 1, maxLength: 300 });

        const post = await this.postRepository.create({
            content,
            userId: new Types.ObjectId(validUserId),
            allowComment: dto.allowComment ?? true,
            commentCount: 0,
            reactionCount: 0,
        });

        const user = await this.userRepository.findByIdSafe(validUserId);
        if (user) {
            post.user = user as unknown as IUser;
        }
        return post;
    };

    getAllMyPosts = async (userId: string) => {
        const validUserId = assertValidObjectId(userId, "userId");
        return await this.postRepository.findAllByUser(validUserId);
    };

    getFeed = async (page = 1, limit = 10) => {
        if (!Number.isInteger(page) || page < 1) {
            throw new AppError("page must be an integer greater than or equal to 1", 400);
        }
        if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
            throw new AppError("limit must be an integer between 1 and 50", 400);
        }
        const skip = (page - 1) * limit;
        const [posts, total] = await Promise.all([
            this.postRepository.findFeed(skip, limit),
            this.postRepository.count({}),
        ]);
        return { posts, total, page, limit };
    };

    getSinglePost = async (postId: string) => {
        const validPostId = assertValidObjectId(postId, "postId");
        const post = await this.postRepository.getOne({ _id: new Types.ObjectId(validPostId) });
        if (!post) throw postNotFound;
        return post;
    };

    updatePost = async (postId: string, dto: UpdatePostDto, userId: string) => {
        const validPostId = assertValidObjectId(postId, "postId");
        const validUserId = assertValidObjectId(userId, "userId");

        const post = await this.postRepository.getOne({ _id: new Types.ObjectId(validPostId) });
        if (!post) throw postNotFound;
        if (post.userId.toString() !== validUserId) throw notPostOwner;

        const updatePayload: Partial<{ content: string; allowComment: boolean }> = {};
        if (dto.content !== undefined) {
            updatePayload.content = assertNonEmptyString(dto.content, "content", { minLength: 1, maxLength: 300 });
        }
        if (dto.allowComment !== undefined) {
            updatePayload.allowComment = dto.allowComment;
        }
        if (Object.keys(updatePayload).length === 0) {
            throw new AppError("At least one field (content or allowComment) is required", 400);
        }

        const updatedPost = await this.postRepository.update(
            { _id: new Types.ObjectId(validPostId) },
            updatePayload,
            { new: true }
        );
        return updatedPost;
    };

    deletePost = async (postId: string, userId: string) => {
        const validPostId = assertValidObjectId(postId, "postId");
        const validUserId = assertValidObjectId(userId, "userId");

        const post = await this.postRepository.getOne({ _id: new Types.ObjectId(validPostId) });
        if (!post) throw postNotFound;
        if (post.userId.toString() !== validUserId) throw notPostOwner;

        await this.postRepository.delete({ _id: new Types.ObjectId(validPostId) });
    };
}
