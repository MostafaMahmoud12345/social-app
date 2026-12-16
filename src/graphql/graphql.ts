import { createPostResolver } from './../app/post/graphql/post.resolver';
import { createHandler } from 'graphql-http/lib/use/express';
import {GraphQLNonNull  ,GraphQLSchema,GraphQLObjectType, GraphQLString,GraphQLID, GraphQLInt, GraphQLBoolean } from "graphql/type";
import { userType } from '../app/user/graphql/user.type';
import { userResolver } from '../app/user/graphql/user.resolver';
import { creatPostTypeResponse } from '../app/post/graphql/post.type';
const query=new GraphQLObjectType({
    name:"RootQuery",
    fields:{
        user:{type:userType,
            args:{id:{type:GraphQLString}},
            resolve:userResolver
        }
    },
        });

const mutation=new GraphQLObjectType({
    name:'RootMutation',
    fields:{
        createPost:{
            type:creatPostTypeResponse,
            args:{content:{type:new GraphQLNonNull(GraphQLString)},allowComment:{type:GraphQLBoolean}},
            resolve:createPostResolver
        }
    }
})
    

const schema=new GraphQLSchema({query:query,
    mutation:mutation
})

export const GQLHandler=createHandler({schema,context:(req)=>{
    return {
        headers:req.headers
    }
}})