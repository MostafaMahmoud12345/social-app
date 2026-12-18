import {
    GraphQLBoolean,
    GraphQLEnumType,
    GraphQLInt,
    GraphQLObjectType,
    GraphQLString,
} from "graphql/type";
import { Gender } from "../app/auth/enum/enum";

export function formatIsoDate(value: unknown): string | null {
    if (!value) return null;
    if (value instanceof Date) return value.toISOString();
    const parsed = new Date(String(value));
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export const GenderEnumType = new GraphQLEnumType({
    name: "Gender",
    description: "User gender enum.",
    values: {
        MALE: { value: Gender.male },
        FEMALE: { value: Gender.femaile },
    },
});

export const DeleteResponseType = new GraphQLObjectType({
    name: "DeleteResponse",
    description: "Standard response returned by delete mutations. Errors return GraphQL errors with extensions.code.",
    fields: {
        success: { type: GraphQLBoolean },
        message: { type: GraphQLString },
        deletedCount: { type: GraphQLInt },
    },
});
