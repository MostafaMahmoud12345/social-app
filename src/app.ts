
import express, { NextFunction,Request,Response } from 'express'
import {router} from "./route"
import cookieParser from "cookie-parser";
import cors from 'cors'
import { globalErrorHandler } from './lib/error/error.handler';
export function createApp(){
    const app = express()
    app.use(express.json())
    app.use(cookieParser());
  app.use(cors({ origin:'*' }));
  app.use(globalErrorHandler);
    app.use('/api',router)
return app
}
