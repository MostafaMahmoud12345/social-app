"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.graphQlAuthGuard = void 0;
exports.authGuard = authGuard;
const error_1 = require("../error/error");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
function authGuard(req, res, next) {
    try {
        const authorization = req.headers.authorization;
        if (!authorization)
            throw new error_1.AppError('authorization is required', 403);
        const Token = authorization?.split(' ')[1];
        if (!Token)
            throw new error_1.AppError('token is required', 403);
        // const token = req.cookies.access_token;;
        // if (!token) throw new AppError('no token provided', 403);
        req.user = jsonwebtoken_1.default.verify(Token, env_1.env.jwt.accessSecret);
        next();
    }
    catch (error) {
        next(error);
    }
}
const graphQlAuthGuard = (context) => {
    const authorization = context.headers.authorization;
    if (!authorization)
        throw new error_1.AppError('authorization is required', 403);
    const token = authorization.split(' ')[1];
    if (!token)
        throw new error_1.AppError('token is required', 403);
    const payloud = jsonwebtoken_1.default.verify(token, env_1.env.jwt.accessSecret);
    return payloud;
};
exports.graphQlAuthGuard = graphQlAuthGuard;
