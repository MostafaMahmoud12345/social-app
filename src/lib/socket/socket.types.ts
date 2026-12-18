import { Server, Socket } from "socket.io";
import { TuserPayloud } from "../interface/userPayloud.type";

export interface SendMessagePayload {
    receiverId: string;
    text: string;
}

export interface GroupMessagePayload {
    groupId: string;
    text: string;
}

export interface TypingPayload {
    receiverId?: string;
    groupId?: string;
}

export interface UserTypingEvent {
    from: {
        _id: string;
        userName?: string;
    };
    groupId?: string;
}

export interface PresenceEvent {
    userId: string;
}

export interface SocketAckResponse<T = unknown> {
    ok: boolean;
    data?: T;
    error?: string;
}

export type SocketAck<T = unknown> = (response: SocketAckResponse<T>) => void;

export interface ServerToClientEvents {
    new_message: (message: unknown) => void;
    "group:message": (message: unknown) => void;
    user_online: (payload: PresenceEvent) => void;
    user_offline: (payload: PresenceEvent) => void;
    user_typing: (payload: UserTypingEvent) => void;
}

export interface ClientToServerEvents {
    send_message: (data: SendMessagePayload, ack?: SocketAck) => void;
    "group:send": (data: GroupMessagePayload, ack?: SocketAck) => void;
    typing: (data: TypingPayload) => void;
}

export interface InterServerEvents {}

export interface SocketData {
    userId: string;
    user: TuserPayloud;
}

export type TypedServer = Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
>;

export type TypedSocket = Socket<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
>;
