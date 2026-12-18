"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeleteResponseType = exports.GenderEnumType = void 0;
exports.formatIsoDate = formatIsoDate;
const type_1 = require("graphql/type");
const enum_1 = require("../app/auth/enum/enum");
function formatIsoDate(value) {
    if (!value)
        return null;
    if (value instanceof Date)
        return value.toISOString();
    const parsed = new Date(String(value));
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}
exports.GenderEnumType = new type_1.GraphQLEnumType({
    name: "Gender",
    description: "User gender enum.",
    values: {
        MALE: { value: enum_1.Gender.male },
        FEMALE: { value: enum_1.Gender.femaile },
    },
});
exports.DeleteResponseType = new type_1.GraphQLObjectType({
    name: "DeleteResponse",
    description: "Standard response returned by delete mutations. Errors return GraphQL errors with extensions.code.",
    fields: {
        success: { type: type_1.GraphQLBoolean },
        message: { type: type_1.GraphQLString },
        deletedCount: { type: type_1.GraphQLInt },
    },
});
