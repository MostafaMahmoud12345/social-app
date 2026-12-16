"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageRepository = void 0;
const tsyringe_1 = require("tsyringe");
const abstract_repository_1 = require("../../../lib/abstract.repository/abstract.repository");
const message_model_1 = require("../model/message.model");
(0, tsyringe_1.injectable)();
class MessageRepository extends abstract_repository_1.AbstractRepository {
    constructor() {
        super(message_model_1.Message);
    }
}
exports.MessageRepository = MessageRepository;
