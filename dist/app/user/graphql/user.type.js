"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userType = void 0;
const type_1 = require("graphql/type");
exports.userType = new type_1.GraphQLObjectType({ name: "userQuery",
    fields: {
        id: { type: type_1.GraphQLID },
        userName: { type: type_1.GraphQLString },
        email: { type: type_1.GraphQLString },
        password: { type: type_1.GraphQLString },
        age: { type: type_1.GraphQLInt },
        isVerified: { type: type_1.GraphQLBoolean, resolve: function (parent) {
                return parent.isVerified;
            } },
    } });
