import { model, Schema } from "mongoose";
import { IMessage, onModel } from "../interface/message.interface";

const schema=new Schema<IMessage>({
    text:{type:String,required:true},
    from:{type:Schema.Types.ObjectId,ref:'User',required:true},
    to:{type:Schema.Types.ObjectId,refPath:'onModel',required:true},
    onModel:{type:String,required:true,enum:onModel}
},
    {timestamps:true});

export const Message=model<IMessage>('Message',schema);