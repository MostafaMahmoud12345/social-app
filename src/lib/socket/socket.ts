import { Server } from "socket.io";
import { Server as HttpServer } from "node:http";
import { socketAuth } from "./socket.auth";
import {
    ClientToServerEvents,
    InterServerEvents,
    ServerToClientEvents,
    SocketData,
    TypedServer,
} from "./socket.types";
import { registerChat } from "../../app/user/socket-io/socket";

const onlineUsers = new Map<string, Set<string>>();

export function isUserOnline(userId: string): boolean {
    const sockets = onlineUsers.get(userId);
    return Boolean(sockets && sockets.size > 0);
}

export function initsocket(httpServer: HttpServer): TypedServer {
    const io: TypedServer = new Server<
        ClientToServerEvents,
        ServerToClientEvents,
        InterServerEvents,
        SocketData
    >(httpServer, {
        cors: { origin: "*" },
    });

    io.use(socketAuth);

    io.on("connection", (socket) => {
        const userId = socket.data.userId;
        socket.join(`user:${userId}`);

        let userSockets = onlineUsers.get(userId);
        const wasOffline = !userSockets || userSockets.size === 0;
        if (!userSockets) {
            userSockets = new Set<string>();
            onlineUsers.set(userId, userSockets);
        }
        userSockets.add(socket.id);

        if (wasOffline) {
            socket.broadcast.emit("user_online", { userId });
        }

        void registerChat(socket, io);

        socket.on("disconnect", () => {
            const sockets = onlineUsers.get(userId);
            if (!sockets) return;

            sockets.delete(socket.id);
            if (sockets.size === 0) {
                onlineUsers.delete(userId);
                socket.broadcast.emit("user_offline", { userId });
            }
        });
    });

    return io;
}
