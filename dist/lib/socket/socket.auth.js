"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.socketAuth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const validation_1 = require("../utils/validation");
const socketAuth = (socket, next) => {
    try {
        const rawToken = socket.handshake.auth?.token;
        if (typeof rawToken !== "string" || rawToken.trim().length === 0) {
            return next(new Error("UNAUTHORIZED"));
        }
        const token = rawToken.startsWith("Bearer ")
            ? rawToken.slice("Bearer ".length).trim()
            : rawToken.trim();
        if (!token) {
            return next(new Error("UNAUTHORIZED"));
        }
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.jwt.accessSecret);
        if (typeof decoded !== "object" || decoded === null) {
            return next(new Error("UNAUTHORIZED"));
        }
        const payload = decoded;
        const userId = (0, validation_1.extractUserIdFromPayload)(payload);
        if (!userId) {
            return next(new Error("UNAUTHORIZED"));
        }
        socket.data.userId = userId;
        socket.data.user = payload;
        next();
    }
    catch {
        next(new Error("UNAUTHORIZED"));
    }
};
exports.socketAuth = socketAuth;
