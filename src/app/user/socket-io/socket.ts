import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import {
    GroupMessagePayload,
    SendMessagePayload,
    SocketAck,
    TypedServer,
    TypedSocket,
    TypingPayload,
} from "../../../lib/socket/socket.types";
import { isValidObjectId } from "../../../lib/utils/validation";
import { onModel } from "../interface/message.interface";
import { UserService } from "../service/user.service";

const userService: UserService = container.resolve<UserService>(TOKENS.UserService);

export async function registerChat(socket: TypedSocket, io: TypedServer): Promise<void> {
    const userId = socket.data.userId;
    const rawUser = socket.data.user as { userName?: string; name?: string };
    const userName = rawUser.userName ?? rawUser.name;

    try {
        const groups = await userService.getMyGroups(userId);
        groups.forEach((group) => {
            socket.join(`group:${group._id.toString()}`);
        });
    } catch (err) {
        console.error("Failed to join group rooms:", err);
    }

    socket.on("send_message", async (data: SendMessagePayload, ack?: SocketAck): Promise<void> => {
        try {
            if (!data || !isValidObjectId(data.receiverId)) {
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
                onModel: onModel.User,
            });

            // Deliver private messages strictly to the receiver's personal room (never io.emit)
            io.to(`user:${data.receiverId}`).emit("new_message", msg);
            ack?.({ ok: true, data: msg });
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to send message";
            console.error("send_message error:", err);
            ack?.({ ok: false, error: message });
        }
    });

    socket.on("group:send", async (data: GroupMessagePayload, ack?: SocketAck): Promise<void> => {
        try {
            if (!data || !isValidObjectId(data.groupId)) {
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
                onModel: onModel.Group,
            });

            io.to(`group:${data.groupId}`).emit("group:message", msg);
            ack?.({ ok: true, data: msg });
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to send group message";
            console.error("group:send error:", err);
            ack?.({ ok: false, error: message });
        }
    });

    socket.on("typing", (data: TypingPayload): void => {
        if (!data) return;

        if (isValidObjectId(data.receiverId)) {
            io.to(`user:${data.receiverId}`).emit("user_typing", {
                from: { _id: userId, userName },
            });
            return;
        }

        if (isValidObjectId(data.groupId)) {
            socket.to(`group:${data.groupId}`).emit("user_typing", {
                from: { _id: userId, userName },
                groupId: data.groupId,
            });
        }
    });
}
