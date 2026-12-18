import jwt from "jsonwebtoken";
import { ExtendedError } from "socket.io";
import { env } from "../config/env";
import { TuserPayloud } from "../interface/userPayloud.type";
import { extractUserIdFromPayload } from "../utils/validation";
import { TypedSocket } from "./socket.types";

export const socketAuth = (
    socket: TypedSocket,
    next: (err?: ExtendedError) => void
): void => {
    try {
        const rawToken: unknown = socket.handshake.auth?.token;
        if (typeof rawToken !== "string" || rawToken.trim().length === 0) {
            return next(new Error("UNAUTHORIZED"));
        }

        const token = rawToken.startsWith("Bearer ")
            ? rawToken.slice("Bearer ".length).trim()
            : rawToken.trim();

        if (!token) {
            return next(new Error("UNAUTHORIZED"));
        }

        const decoded = jwt.verify(token, env.jwt.accessSecret);
        if (typeof decoded !== "object" || decoded === null) {
            return next(new Error("UNAUTHORIZED"));
        }

        const payload = decoded as TuserPayloud;
        const userId = extractUserIdFromPayload(payload as Record<string, unknown>);
        if (!userId) {
            return next(new Error("UNAUTHORIZED"));
        }

        socket.data.userId = userId;
        socket.data.user = payload;
        next();
    } catch {
        next(new Error("UNAUTHORIZED"));
    }
};
