"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerChat = registerChat;
const container_1 = __importDefault(require("../../../lib/di/container"));
const tokens_1 = require("../../../lib/di/tokens");
const validation_1 = require("../../../lib/utils/validation");
const message_interface_1 = require("../interface/message.interface");
const userService = container_1.default.resolve(tokens_1.TOKENS.UserService);
async function registerChat(socket, io) {
    const userId = socket.data.userId;
    const rawUser = socket.data.user;
    const userName = rawUser.userName ?? rawUser.name;
    try {
        const groups = await userService.getMyGroups(userId);
        groups.forEach((group) => {
            socket.join(`group:${group._id.toString()}`);
        });
    }
    catch (err) {
        console.error("Failed to join group rooms:", err);
    }
    socket.on("send_message", async (data, ack) => {
        try {
            if (!data || !(0, validation_1.isValidObjectId)(data.receiverId)) {
                ack?.({ ok: false, error: "Invalid receiverId" });
                return;
            }
            if (typeof data.text !== "string" || data.text.trim().length === 0) {
                ack?.({ ok: false, error: "Message text is required" });
                return;
            }
            const msg = await userService.saveMessage(userId, {
                text: data.text.trim(),
                to: data.receiverId,
                onModel: message_interface_1.onModel.User,
            });
            // Deliver private messages strictly to the receiver's personal room (never io.emit)
            io.to(`user:${data.receiverId}`).emit("new_message", msg);
            ack?.({ ok: true, data: msg });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : "Failed to send message";
            console.error("send_message error:", err);
            ack?.({ ok: false, error: message });
        }
    });
    socket.on("group:send", async (data, ack) => {
        try {
            if (!data || !(0, validation_1.isValidObjectId)(data.groupId)) {
                ack?.({ ok: false, error: "Invalid groupId" });
                return;
            }
            if (typeof data.text !== "string" || data.text.trim().length === 0) {
                ack?.({ ok: false, error: "Message text is required" });
                return;
            }
            const msg = await userService.saveMessage(userId, {
                text: data.text.trim(),
                to: data.groupId,
                onModel: message_interface_1.onModel.Group,
            });
            io.to(`group:${data.groupId}`).emit("group:message", msg);
            ack?.({ ok: true, data: msg });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : "Failed to send group message";
            console.error("group:send error:", err);
            ack?.({ ok: false, error: message });
        }
    });
    socket.on("typing", (data) => {
        if (!data)
            return;
        if ((0, validation_1.isValidObjectId)(data.receiverId)) {
            io.to(`user:${data.receiverId}`).emit("user_typing", {
                from: { _id: userId, userName },
            });
            return;
        }
        if ((0, validation_1.isValidObjectId)(data.groupId)) {
            socket.to(`group:${data.groupId}`).emit("user_typing", {
                from: { _id: userId, userName },
                groupId: data.groupId,
            });
        }
    });
}
