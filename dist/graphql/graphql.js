"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQLHandler = void 0;
const post_resolver_1 = require("./../app/post/graphql/post.resolver");
const express_1 = require("graphql-http/lib/use/express");
const type_1 = require("graphql/type");
const user_type_1 = require("../app/user/graphql/user.type");
const user_resolver_1 = require("../app/user/graphql/user.resolver");
const post_type_1 = require("../app/post/graphql/post.type");
const query = new type_1.GraphQLObjectType({
    name: "RootQuery",
    fields: {
        user: { type: user_type_1.userType,
            args: { id: { type: type_1.GraphQLString } },
            resolve: user_resolver_1.userResolver
        }
    },
});
const mutation = new type_1.GraphQLObjectType({
    name: 'RootMutation',
    fields: {
        createPost: {
            type: post_type_1.creatPostTypeResponse,
            args: { content: { type: new type_1.GraphQLNonNull(type_1.GraphQLString) }, allowComment: { type: type_1.GraphQLBoolean } },
            resolve: post_resolver_1.createPostResolver
        }
    }
});
const schema = new type_1.GraphQLSchema({ query: query,
    mutation: mutation
});
exports.GQLHandler = (0, express_1.createHandler)({ schema, context: (req) => {
        return {
            headers: req.headers
        };
    } });
