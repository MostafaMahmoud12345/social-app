import { HydratedDocument, Schema, Types, model } from "mongoose";
import { IFriend } from "../interface/friend.interface";

export type FriendDocument = HydratedDocument<IFriend>;

const schema = new Schema<IFriend>(
    {
        userId: { type: Types.ObjectId, ref: "User", required: true },
        friendId: { type: Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: {
        createdAt:true
    }}
);


export const Friend = model<IFriend>("Friend", schema);
