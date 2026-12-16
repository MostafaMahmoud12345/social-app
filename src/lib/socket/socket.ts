import { Server } from "socket.io";
import{Server as HttpServer } from 'node:http'
import { socketAuth } from "./socket.auth";
import { registerChat } from "../../app/user/socket-io/socket";
export function initsocket(httpServer:HttpServer){
const io=new Server(httpServer,{
    cors:{origin:'*'}
})
io.use(socketAuth)
io.on('connection',(socket)=>{
socket.join(`user:${socket.data.user.id}`);
    registerChat(socket,io);
    
})
}