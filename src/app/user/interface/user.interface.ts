import { Gender, Provider } from "../../auth/enum/enum";

export interface IUser {
    userName: string;
    email: string;
    password?: string;
    provider?: Provider;
    gender?: Gender;
    profilePicturePath?: string;
    bio?: string;
    phoneNumber?: string;
    isPrivate?: boolean;
    isVerified?: boolean;
    isDeleted?: boolean;
    twoStepVerification?: boolean;
    FCMToken?: string[];
    createdAt?: Date;
    updatedAt?: Date;
}
