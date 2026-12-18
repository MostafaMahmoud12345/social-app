import { Types } from "mongoose";
import { AppError } from "../error/error";

export function isValidObjectId(id: unknown): id is string {
    return typeof id === "string" && Types.ObjectId.isValid(id);
}

export function assertValidObjectId(id: unknown, fieldName = "ID"): string {
    if (!isValidObjectId(id)) {
        throw new AppError(`Invalid ${fieldName}`, 400);
    }
    return id;
}

export function assertNonEmptyString(
    value: unknown,
    fieldName: string,
    options?: { minLength?: number; maxLength?: number }
): string {
    if (typeof value !== "string") {
        throw new AppError(`${fieldName} must be a string`, 400);
    }
    const trimmed = value.trim();
    const min = options?.minLength ?? 1;
    if (trimmed.length < min) {
        throw new AppError(`${fieldName} must be at least ${min} character(s)`, 400);
    }
    if (options?.maxLength !== undefined && trimmed.length > options.maxLength) {
        throw new AppError(`${fieldName} must be at most ${options.maxLength} characters`, 400);
    }
    return trimmed;
}

export function extractUserIdFromPayload(payload: Record<string, unknown>): string | null {
    const rawId = payload.id ?? payload.sub;
    if (!rawId) return null;
    if (typeof rawId === "string" && rawId.trim().length > 0) return rawId;
    if (typeof rawId === "object" && typeof (rawId as { toString(): string }).toString === "function") {
        const str = rawId.toString();
        return str && str !== "[object Object]" ? str : null;
    }
    return null;
}

export function resolveIdString(value: unknown): string {
    if (!value) return "";
    if (typeof value === "string") return value;
    if (typeof value === "object") {
        const withId = value as { _id?: unknown; id?: unknown; toString(): string };
        if (withId._id && withId._id !== value) return resolveIdString(withId._id);
        if (typeof withId.id === "string") return withId.id;
        return withId.toString();
    }
    return String(value);
}
