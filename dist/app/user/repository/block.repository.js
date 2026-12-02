"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlockRepository = void 0;
const abstract_repository_1 = require("../../../lib/abstract.repository/abstract.repository");
const block_model_1 = require("../model/block.model");
class BlockRepository extends abstract_repository_1.AbstractRepository {
    constructor() {
        super(block_model_1.Block);
    }
}
exports.BlockRepository = BlockRepository;
exports.default = new BlockRepository();
