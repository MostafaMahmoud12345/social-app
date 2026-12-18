import { Types } from "mongoose";
export enum onModel{
    User='User',
    Group='Group'
}
export interface IMessage {
    text: string;
    to: string | Types.ObjectId;
    from: string | Types.ObjectId;
    onModel: onModel;
    createdAt?: Date;
    updatedAt?: Date;
}