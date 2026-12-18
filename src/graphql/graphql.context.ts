import { GraphQLError } from "graphql";
import type { RequestHeaders } from "graphql-http";
import { AppError } from "../lib/error/error";
import {
    AuthGraphQLContext,
    extractBearerToken,
    graphQlAuthGuard,
    verifyAccessToken,
} from "../lib/auth/authGuard";
import { extractUserIdFromPayload } from "../lib/utils/validation";
import { TuserPayloud } from "../lib/interface/userPayloud.type";

export interface GraphQLContext extends AuthGraphQLContext {
    headers: RequestHeaders;
    [key: string]: unknown;
}

function readHeader(headers: RequestHeaders, name: string): string | string[] | undefined {
    if (typeof (headers as { get?: unknown }).get === "function") {
        const value = (headers as { get: (key: string) => string | null }).get(name);
        return value ?? undefined;
    }
    const record = headers as Record<string, string | string[] | undefined>;
    return record[name] ?? record[name.toLowerCase()];
}

export function buildGraphQLContext(headers: RequestHeaders): GraphQLContext {
    const authHeader = readHeader(headers, "authorization");
    if (!authHeader) {
        return {
            headers,
            user: null,
            userId: null,
            authError: "Authorization header is required",
        };
    }

    const token = extractBearerToken(authHeader);
    if (!token) {
        return {
            headers,
            user: null,
            userId: null,
            authError: "Invalid Authorization header format. Expected: Bearer <token>",
        };
    }

    try {
        const payload = verifyAccessToken(token);
        const userId = extractUserIdFromPayload(payload as Record<string, unknown>);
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
    } catch {
        return {
            headers,
            user: null,
            userId: null,
            authError: "Invalid or expired JWT token",
        };
    }
}

export function requireGraphQLAuth(context: GraphQLContext): { user: TuserPayloud; userId: string } {
    return graphQlAuthGuard(context);
}

function statusToErrorCode(statusCode: number): string {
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

export function toGraphQLError(error: unknown): GraphQLError {
    if (error instanceof GraphQLError) {
        return error;
    }
    if (error instanceof AppError) {
        return new GraphQLError(error.message, {
            extensions: {
                code: statusToErrorCode(error.statusCode),
                http: { status: error.statusCode },
            },
        });
    }
    if (error instanceof Error) {
        return new GraphQLError(error.message, {
            extensions: {
                code: "INTERNAL_SERVER_ERROR",
                http: { status: 500 },
            },
        });
    }
    return new GraphQLError("Unexpected server error", {
        extensions: {
            code: "INTERNAL_SERVER_ERROR",
            http: { status: 500 },
        },
    });
}
