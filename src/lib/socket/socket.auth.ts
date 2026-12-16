import  Jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ExtendedError, Socket } from 'socket.io';
export const socketAuth=(Socket:Socket,next:(err?:ExtendedError|undefined)=>void)=>{
   try {
    const token=Socket.handshake.auth.token
    if(!token) return next( new Error('unauthorized'))
    const payloud=Jwt.verify(token,env.jwt.accessSecret);
    Socket.data.user=payloud;
    next();
 } catch (error) {
    next( new Error('unauthorized'))
 }
}