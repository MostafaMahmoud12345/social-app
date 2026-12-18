"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidObjectId = isValidObjectId;
exports.assertValidObjectId = assertValidObjectId;
exports.assertNonEmptyString = assertNonEmptyString;
exports.extractUserIdFromPayload = extractUserIdFromPayload;
exports.resolveIdString = resolveIdString;
const mongoose_1 = require("mongoose");
const error_1 = require("../error/error");
function isValidObjectId(id) {
    return typeof id === "string" && mongoose_1.Types.ObjectId.isValid(id);
}
function assertValidObjectId(id, fieldName = "ID") {
    if (!isValidObjectId(id)) {
        throw new error_1.AppError(`Invalid ${fieldName}`, 400);
    }
    return id;
}
function assertNonEmptyString(value, fieldName, options) {
    if (typeof value !== "string") {
        throw new error_1.AppError(`${fieldName} must be a string`, 400);
    }
    const trimmed = value.trim();
    const min = options?.minLength ?? 1;
    if (trimmed.length < min) {
        throw new error_1.AppError(`${fieldName} must be at least ${min} character(s)`, 400);
    }
    if (options?.maxLength !== undefined && trimmed.length > options.maxLength) {
        throw new error_1.AppError(`${fieldName} must be at most ${options.maxLength} characters`, 400);
    }
    return trimmed;
}
function extractUserIdFromPayload(payload) {
    const rawId = payload.id ?? payload.sub;
    if (!rawId)
        return null;
    if (typeof rawId === "string" && rawId.trim().length > 0)
        return rawId;
    if (typeof rawId === "object" && typeof rawId.toString === "function") {
        const str = rawId.toString();
        return str && str !== "[object Object]" ? str : null;
    }
    return null;
}
function resolveIdString(value) {
    if (!value)
        return "";
    if (typeof value === "string")
        return value;
    if (typeof value === "object") {
        const withId = value;
        if (withId._id && withId._id !== value)
            return resolveIdString(withId._id);
        if (typeof withId.id === "string")
            return withId.id;
        return withId.toString();
    }
    return String(value);
}
