"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.creatPostTypeResponse = exports.createPostType = void 0;
const type_1 = require("graphql/type");
const user_type_1 = require("../../user/graphql/user.type");
exports.createPostType = new type_1.GraphQLObjectType({
    name: "createPostType",
    fields: {
        id: { type: type_1.GraphQLID },
        content: { type: type_1.GraphQLString },
        allowComment: { type: type_1.GraphQLBoolean },
        user: { type: user_type_1.userType }
    }
});
exports.creatPostTypeResponse = new type_1.GraphQLObjectType({
    name: "creatPostTypeResponse",
    fields: {
        message: { type: type_1.GraphQLString },
        success: { type: type_1.GraphQLBoolean },
        data: { type: exports.createPostType }
    }
});
