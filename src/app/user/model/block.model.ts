import { HydratedDocument, Schema, Types, model } from "mongoose";
import { IBlock } from "../interface/block.interface";

export type BlockDocument = HydratedDocument<IBlock>;

const schema = new Schema<IBlock>(
    {
        blockerId: { type: Types.ObjectId, ref: "User", required: true },
        blockedId: { type: Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: {
        createdAt:true
    }}
);


export const Block = model<IBlock>("Block", schema);
