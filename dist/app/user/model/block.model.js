"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Block = void 0;
const mongoose_1 = require("mongoose");
const schema = new mongoose_1.Schema({
    blockerId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
    blockedId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
}, { timestamps: {
        createdAt: true
    } });
exports.Block = (0, mongoose_1.model)("Block", schema);
