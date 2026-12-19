import type { genderEnum } from "../../common/Types/enum.js";

export type UpdateProfileBody = {
    firstName?: string;
    lastName?: string;
    gender?: genderEnum;
    profilePicture?: string;
    coverPictures?: string[];
    phoneNumber?: string;
    age?: number;
};