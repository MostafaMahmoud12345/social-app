import { GraphQLBoolean, GraphQLID,GraphQLObjectType, GraphQLString } from "graphql/type";
import {userType} from '../../user/graphql/user.type'

export const createPostType=new GraphQLObjectType({
    name:"createPostType",
    fields:{
        id:{type:GraphQLID},
        content:{type:GraphQLString},
        allowComment:{type:GraphQLBoolean},
        user:{type:userType}
    }
})
export const creatPostTypeResponse=new GraphQLObjectType({
    name:"creatPostTypeResponse",
    fields:{
        message:{type:GraphQLString},
        success:{type:GraphQLBoolean},
        data:{type:createPostType}
    }
})