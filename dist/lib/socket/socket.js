"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initsocket = initsocket;
const socket_io_1 = require("socket.io");
const socket_auth_1 = require("./socket.auth");
const socket_1 = require("../../app/user/socket-io/socket");
function initsocket(httpServer) {
    const io = new socket_io_1.Server(httpServer, {
        cors: { origin: '*' }
    });
    io.use(socket_auth_1.socketAuth);
    io.on('connection', (socket) => {
        socket.join(`user:${socket.data.user.id}`);
        (0, socket_1.registerChat)(socket, io);
    });
}
