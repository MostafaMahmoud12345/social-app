import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { GraphQLError } from "graphql";
import { AppError } from "../error/error";
import { env } from "../config/env";
import { TuserPayloud } from "../interface/userPayloud.type";
import { extractUserIdFromPayload } from "../utils/validation";

export function extractBearerToken(authorization?: string | string[]): string | null {
    const header = Array.isArray(authorization) ? authorization[0] : authorization;
    if (!header || typeof header !== "string") return null;

    const parts = header.trim().split(/\s+/);
    if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer" || !parts[1]) {
        return null;
    }
    return parts[1];
}

export function verifyAccessToken(token: string): TuserPayloud {
    const decoded = jwt.verify(token, env.jwt.accessSecret);
    if (typeof decoded !== "object" || decoded === null) {
        throw new AppError("Invalid token payload", 401);
    }
    return decoded as TuserPayloud;
}

export function authGuard(req: Request, _res: Response, next: NextFunction): void {
    try {
        const authorization = req.headers.authorization;
        if (!authorization) throw new AppError("authorization is required", 403);

        const token = extractBearerToken(authorization);
        if (!token) throw new AppError("token is required", 403);

        req.user = jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
        next();
    } catch (error) {
        next(error);
    }
}

export interface AuthGraphQLContext {
    user: TuserPayloud | null;
    userId: string | null;
    authError: string | null;
}

export const graphQlAuthGuard = (
    context: AuthGraphQLContext
): { user: TuserPayloud; userId: string } => {
    if (!context.user || !context.userId) {
        throw new GraphQLError(context.authError ?? "Authentication required", {
            extensions: {
                code: "UNAUTHENTICATED",
                http: { status: 401 },
            },
        });
    }
    const userId = context.userId || extractUserIdFromPayload(context.user as Record<string, unknown>);
    if (!userId) {
        throw new GraphQLError("Invalid token payload: missing userId", {
            extensions: {
                code: "UNAUTHENTICATED",
                http: { status: 401 },
            },
        });
    }
    return { user: context.user, userId };
};
