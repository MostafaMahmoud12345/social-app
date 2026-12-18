"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isUserOnline = isUserOnline;
exports.initsocket = initsocket;
const socket_io_1 = require("socket.io");
const socket_auth_1 = require("./socket.auth");
const socket_1 = require("../../app/user/socket-io/socket");
const onlineUsers = new Map();
function isUserOnline(userId) {
    const sockets = onlineUsers.get(userId);
    return Boolean(sockets && sockets.size > 0);
}
function initsocket(httpServer) {
    const io = new socket_io_1.Server(httpServer, {
        cors: { origin: "*" },
    });
    io.use(socket_auth_1.socketAuth);
    io.on("connection", (socket) => {
        const userId = socket.data.userId;
        socket.join(`user:${userId}`);
        let userSockets = onlineUsers.get(userId);
        const wasOffline = !userSockets || userSockets.size === 0;
        if (!userSockets) {
            userSockets = new Set();
            onlineUsers.set(userId, userSockets);
        }
        userSockets.add(socket.id);
        if (wasOffline) {
            socket.broadcast.emit("user_online", { userId });
        }
        void (0, socket_1.registerChat)(socket, io);
        socket.on("disconnect", () => {
            const sockets = onlineUsers.get(userId);
            if (!sockets)
                return;
            sockets.delete(socket.id);
            if (sockets.size === 0) {
                onlineUsers.delete(userId);
                socket.broadcast.emit("user_offline", { userId });
            }
        });
    });
    return io;
}
