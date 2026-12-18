import { HydratedDocument, Types } from "mongoose";
import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { IPost } from "../interface/post.interface";
import { Post } from "../model/post.model";

@injectable()
export class PostRepository extends AbstractRepository<IPost> {
    constructor() {
        super(Post);
    }

    async findAllByUser(userId: string): Promise<HydratedDocument<IPost>[]> {
        return await this.model
            .find({ userId: new Types.ObjectId(userId) })
            .sort({ createdAt: -1 });
    }

    async findFeed(skip: number, limit: number): Promise<HydratedDocument<IPost>[]> {
        return await this.model
            .find({})
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
    }
}

export default new PostRepository();
