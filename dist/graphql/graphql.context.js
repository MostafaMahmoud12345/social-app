"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildGraphQLContext = buildGraphQLContext;
exports.requireGraphQLAuth = requireGraphQLAuth;
exports.toGraphQLError = toGraphQLError;
const graphql_1 = require("graphql");
const error_1 = require("../lib/error/error");
const authGuard_1 = require("../lib/auth/authGuard");
const validation_1 = require("../lib/utils/validation");
function readHeader(headers, name) {
    if (typeof headers.get === "function") {
        const value = headers.get(name);
        return value ?? undefined;
    }
    const record = headers;
    return record[name] ?? record[name.toLowerCase()];
}
function buildGraphQLContext(headers) {
    const authHeader = readHeader(headers, "authorization");
    if (!authHeader) {
        return {
            headers,
            user: null,
            userId: null,
            authError: "Authorization header is required",
        };
    }
    const token = (0, authGuard_1.extractBearerToken)(authHeader);
    if (!token) {
        return {
            headers,
            user: null,
            userId: null,
            authError: "Invalid Authorization header format. Expected: Bearer <token>",
        };
    }
    try {
        const payload = (0, authGuard_1.verifyAccessToken)(token);
        const userId = (0, validation_1.extractUserIdFromPayload)(payload);
        if (!userId) {
            return {
                headers,
                user: null,
                userId: null,
                authError: "Invalid token payload: missing user ID",
            };
        }
        return {
            headers,
            user: payload,
            userId,
            authError: null,
        };
    }
    catch {
        return {
            headers,
            user: null,
            userId: null,
            authError: "Invalid or expired JWT token",
        };
    }
}
function requireGraphQLAuth(context) {
    return (0, authGuard_1.graphQlAuthGuard)(context);
}
function statusToErrorCode(statusCode) {
    switch (statusCode) {
        case 400:
            return "BAD_USER_INPUT";
        case 401:
            return "UNAUTHENTICATED";
        case 403:
            return "FORBIDDEN";
        case 404:
            return "NOT_FOUND";
        case 409:
            return "CONFLICT";
        default:
            return "INTERNAL_SERVER_ERROR";
    }
}
function toGraphQLError(error) {
    if (error instanceof graphql_1.GraphQLError) {
        return error;
    }
    if (error instanceof error_1.AppError) {
        return new graphql_1.GraphQLError(error.message, {
            extensions: {
                code: statusToErrorCode(error.statusCode),
                http: { status: error.statusCode },
            },
        });
    }
    if (error instanceof Error) {
        return new graphql_1.GraphQLError(error.message, {
            extensions: {
                code: "INTERNAL_SERVER_ERROR",
                http: { status: 500 },
            },
        });
    }
    return new graphql_1.GraphQLError("Unexpected server error", {
        extensions: {
            code: "INTERNAL_SERVER_ERROR",
            http: { status: 500 },
        },
    });
}
