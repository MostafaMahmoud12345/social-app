import { DeleteResult, HydratedDocument, Model, QueryFilter, QueryOptions, UpdateQuery, UpdateResult } from "mongoose";

export abstract class AbstractRepository<T> {
    protected constructor(protected readonly model: Model<T>) {}

    async create(data: T): Promise<HydratedDocument<T>> {
        return await this.model.create(data);
    }

    async update(
        filter: QueryFilter<T>,
        newData: UpdateQuery<T>,
        options?: QueryOptions<T>
    ): Promise<HydratedDocument<T> | null> {
        return await this.model.findOneAndUpdate(filter, newData, options);
    }

    async updateMany(
        filter: QueryFilter<T>,
        newData: UpdateQuery<T>
    ): Promise<UpdateResult> {
        return await this.model.updateMany(filter, newData);
    }

    async delete(filter: QueryFilter<T>): Promise<DeleteResult> {
        return await this.model.deleteOne(filter);
    }

    async deleteMany(filter: QueryFilter<T>): Promise<DeleteResult> {
        return await this.model.deleteMany(filter);
    }

    async getOne(
        filter: QueryFilter<T>,
        options?: QueryOptions<T>
    ): Promise<HydratedDocument<T> | null> {
        return await this.model.findOne(filter, null, options);
    }

    async getMany(
        filter: QueryFilter<T>,
        options?: QueryOptions<T>
    ): Promise<HydratedDocument<T>[]> {
        return await this.model.find(filter, null, options);
    }

    async count(filter: QueryFilter<T> = {}): Promise<number> {
        return await this.model.countDocuments(filter);
    }
}