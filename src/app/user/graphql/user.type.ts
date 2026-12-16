import { GraphQLObjectType, GraphQLID, GraphQLString, GraphQLInt, GraphQLBoolean } from "graphql/type";

export const userType=new GraphQLObjectType(
    {name:"userQuery",
        fields:{
            id:{type:GraphQLID},
            userName:{type:GraphQLString},
            email:{type:GraphQLString},
            password:{type:GraphQLString},
            age:{type:GraphQLInt},
            isVerified:{type:GraphQLBoolean,resolve:function(parent:any){
                return parent.isVerified
            }},
        }})