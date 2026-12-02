"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequest = void 0;
const mongoose_1 = require("mongoose");
const schema = new mongoose_1.Schema({
    senderId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
}, { timestamps: {
        createdAt: true
    } });
exports.FriendRequest = (0, mongoose_1.model)("FriendRequest", schema);
