"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.socketAuth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const socketAuth = (Socket, next) => {
    try {
        const token = Socket.handshake.auth.token;
        if (!token)
            return next(new Error('unauthorized'));
        const payloud = jsonwebtoken_1.default.verify(token, env_1.env.jwt.accessSecret);
        Socket.data.user = payloud;
        next();
    }
    catch (error) {
        next(new Error('unauthorized'));
    }
};
exports.socketAuth = socketAuth;
