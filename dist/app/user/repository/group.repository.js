"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupRepository = void 0;
const tsyringe_1 = require("tsyringe");
const abstract_repository_1 = require("../../../lib/abstract.repository/abstract.repository");
const group_model_1 = require("../model/group.model");
(0, tsyringe_1.injectable)();
class GroupRepository extends abstract_repository_1.AbstractRepository {
    constructor() {
        super(group_model_1.Group);
    }
}
exports.GroupRepository = GroupRepository;
