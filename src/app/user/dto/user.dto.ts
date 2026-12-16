import { Types } from "mongoose";
import { Gender } from "../../auth/enum/enum";

export interface UpdateProfileDto {
    userName?: string;
    bio?: string;
    phoneNumber?: string;
    gender?: Gender;
}

export interface UpdatePrivacyDto {
    isPrivate: boolean;
}
export interface CreatGroupDto{
    name:string,
    users?:(string|Types.ObjectId)[],
}
