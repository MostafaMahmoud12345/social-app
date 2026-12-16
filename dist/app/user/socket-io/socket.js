"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerChat = registerChat;
const tokens_1 = require("../../../lib/di/tokens");
const container_1 = __importDefault(require("../../../lib/di/container"));
const message_interface_1 = require("../interface/message.interface");
const userService = container_1.default.resolve(tokens_1.TOKENS.UserService);
async function registerChat(socket, io) {
    let me = { id: socket.data.user.id, userName: socket.data.user.userName };
    const groups = await userService.getMyGroups(me.id);
    groups.forEach((group) => socket.join(`group:${group._id}`));
    socket.on('private:send', async (data) => {
        try {
            const msg = await userService.saveMessage(me.id, {
                text: data.text,
                to: data.to,
                onModel: message_interface_1.onModel.User,
            });
            io.to([`user:${data.to}`, `user:${me.id}`]).emit('private:message', msg);
        }
        catch (err) {
            console.error('private:send error:', err);
        }
    });
    socket.on('group:send', async (data) => {
        const msg = await userService.saveMessage(me.id, {
            text: data.text,
            to: data.groupId,
            onModel: message_interface_1.onModel.Group
        });
        io.to(`group:${data.groupId}`).emit('group:message', msg);
    });
    socket.on('typing', (data) => {
        if (data.to) {
            io.to(`user:${data.to}`).emit('typing', { from: { _id: me.id, userName: me.userName } });
        }
        if (data.groupId) {
            io.to(`group:${data.groupId}`).emit('typing', { from: { _id: me.id, userName: me.userName || socket.data.user?.name },
                groupId: data.groupId });
        }
    });
}
