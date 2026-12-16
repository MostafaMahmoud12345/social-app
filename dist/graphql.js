"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQLhandler = void 0;
const express_1 = require("graphql-http/lib/use/express");
const type_1 = require("graphql/type");
const user_type_1 = require("./app/user/graphql/user.type");
const user_resolver_1 = require("./app/user/graphql/user.resolver");
const query = new type_1.GraphQLObjectType({
    name: "RootQuery",
    fields: {
        user: { type: user_type_1.userType,
            resolve: user_resolver_1.userResolver
        }
    },
});
const schema = new type_1.GraphQLSchema({ query: query });
exports.GQLhandler = (0, express_1.createHandler)({ schema });
