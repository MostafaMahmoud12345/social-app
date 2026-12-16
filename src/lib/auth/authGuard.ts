import {AppError} from "../error/error";
import jwt, { JwtPayload } from "jsonwebtoken";
import {env} from "../config/env";
import { NextFunction,Request,Response } from "express";


export function authGuard(req:Request, res:Response, next:NextFunction) {
    try {
        const authorization=req.headers.authorization
         if(!authorization)throw new AppError('authorization is required',403)

        const Token=authorization?.split(' ')[1]
        if(!Token)throw new AppError('token is required',403)


        // const token = req.cookies.access_token;;
        // if (!token) throw new AppError('no token provided', 403);
        req.user = jwt.verify(Token, env.jwt.accessSecret) as JwtPayload;
        next();
    } catch (error) {
        next(error);
    }
}
export const graphQlAuthGuard=(context:any)=>{
   const authorization=context.headers.authorization
 if(!authorization)throw new AppError('authorization is required',403)
   const token=authorization.split(' ')[1]
if(!token)throw new AppError('token is required',403)
   const payloud=jwt.verify(token,env.jwt.accessSecret) as JwtPayload
return payloud;
}
