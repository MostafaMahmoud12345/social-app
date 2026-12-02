import { HydratedDocument, Schema, Types, model } from "mongoose";
import { IFriendRequest } from "../interface/friendRequest.interface";

export type FriendRequestDocument = HydratedDocument<IFriendRequest>;

const schema = new Schema<IFriendRequest>(
    {
        senderId: { type: Types.ObjectId, ref: "User", required: true },
        receiverId: { type: Types.ObjectId, ref: "User", required: true },
    },
    { timestamps:{
        createdAt:true
    }}
);


export const FriendRequest = model<IFriendRequest>("FriendRequest", schema);
