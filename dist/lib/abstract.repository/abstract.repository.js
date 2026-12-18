"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AbstractRepository = void 0;
class AbstractRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create(data) {
        return await this.model.create(data);
    }
    async update(filter, newData, options) {
        return await this.model.findOneAndUpdate(filter, newData, options);
    }
    async updateMany(filter, newData) {
        return await this.model.updateMany(filter, newData);
    }
    async delete(filter) {
        return await this.model.deleteOne(filter);
    }
    async deleteMany(filter) {
        return await this.model.deleteMany(filter);
    }
    async getOne(filter, options) {
        return await this.model.findOne(filter, null, options);
    }
    async getMany(filter, options) {
        return await this.model.find(filter, null, options);
    }
    async count(filter = {}) {
        return await this.model.countDocuments(filter);
    }
}
exports.AbstractRepository = AbstractRepository;
