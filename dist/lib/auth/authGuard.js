"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.graphQlAuthGuard = void 0;
exports.extractBearerToken = extractBearerToken;
exports.verifyAccessToken = verifyAccessToken;
exports.authGuard = authGuard;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const graphql_1 = require("graphql");
const error_1 = require("../error/error");
const env_1 = require("../config/env");
const validation_1 = require("../utils/validation");
function extractBearerToken(authorization) {
    const header = Array.isArray(authorization) ? authorization[0] : authorization;
    if (!header || typeof header !== "string")
        return null;
    const parts = header.trim().split(/\s+/);
    if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer" || !parts[1]) {
        return null;
    }
    return parts[1];
}
function verifyAccessToken(token) {
    const decoded = jsonwebtoken_1.default.verify(token, env_1.env.jwt.accessSecret);
    if (typeof decoded !== "object" || decoded === null) {
        throw new error_1.AppError("Invalid token payload", 401);
    }
    return decoded;
}
function authGuard(req, _res, next) {
    try {
        const authorization = req.headers.authorization;
        if (!authorization)
            throw new error_1.AppError("authorization is required", 403);
        const token = extractBearerToken(authorization);
        if (!token)
            throw new error_1.AppError("token is required", 403);
        req.user = jsonwebtoken_1.default.verify(token, env_1.env.jwt.accessSecret);
        next();
    }
    catch (error) {
        next(error);
    }
}
const graphQlAuthGuard = (context) => {
    if (!context.user || !context.userId) {
        throw new graphql_1.GraphQLError(context.authError ?? "Authentication required", {
            extensions: {
                code: "UNAUTHENTICATED",
                http: { status: 401 },
            },
        });
    }
    const userId = context.userId || (0, validation_1.extractUserIdFromPayload)(context.user);
    if (!userId) {
        throw new graphql_1.GraphQLError("Invalid token payload: missing userId", {
            extensions: {
                code: "UNAUTHENTICATED",
                http: { status: 401 },
            },
        });
    }
    return { user: context.user, userId };
};
exports.graphQlAuthGuard = graphQlAuthGuard;
