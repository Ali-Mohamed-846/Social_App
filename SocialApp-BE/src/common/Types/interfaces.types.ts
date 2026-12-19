
import type { Jwt, JwtPayload, PrivateKey, PublicKey, Secret, SignOptions, VerifyOptions } from "jsonwebtoken"
import type { genderEnum, providersEnum, roleEnum, tokenTypeEnum } from "./enum.js"
import { Document, Types } from "mongoose";
import type { Request } from "express";
import type { z } from "zod";
import type { loginSchema, resetPasswordSchema, signupSchema, updateProfileSchema } from "../../Modules/Auth/auth.validation.js";
export interface IGenerateTokenPayload{
payload : string | object | Buffer
secret : Secret | PrivateKey
options?  : SignOptions
}
export interface IVerifyTokenPayload{
    token: string
    secret: Secret | PublicKey
    options? : VerifyOptions
}
export type IVerifyTokenResponse = string | JwtPayload | Jwt

  export type ITokenPayload = JwtPayload & {
    exp: number;
    jti: string;
};
export interface  IDecodeTokenPayload { 

token: string
tokentype : tokenTypeEnum


}
export interface ISignaturePayload { 

role: string
tokentype : tokenTypeEnum


}
export interface ISignatures { 

access_token_secret:string | undefined
access_token_expires_in:string | undefined
refresh_token_secret:string | undefined
refresh_token_expires_in:string | undefined

}
export interface IMessageType { 

subject:string
purpose:string
email:string

}
export interface IForgetPassword { 

otp:number
newpassword:string
email:string

}
   

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  password: string;
  gender: genderEnum;
  role: roleEnum;

  isEmailVerified: boolean;
  isTwoStepVerification: boolean;

  profilePicture: string;
  coverPictures: string[];

  provider: providersEnum;
  googleSub: string;
  phoneNumber?: string;
  age: number;
fcmToken?:string
  isPrivate: boolean;
}

export interface IAuthRequest extends Request {
    authUser: IUser;
    accessTokenData: ITokenPayload;
    refreshTokenData: ITokenPayload;
      validate?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
    };
}

export interface IFollowRequest extends Document {
  sender: Types.ObjectId;
  receiver: Types.ObjectId;
  status: "pending" | "accepted" | "rejected";
}
export interface IFollow extends Document {
  follower: Types.ObjectId;
  following: Types.ObjectId;
}
export interface IComments extends Document {
  postId: Types.ObjectId;
  createdBy: Types.ObjectId;
   content: string;
  parentId: Types.ObjectId | null;
}

export interface IPosts extends Document {
    createdBy: Types.ObjectId;
    caption?: string;
    image?: string;

}
export interface INotification {
    recipient_id: Types.ObjectId;
    sender_id: Types.ObjectId;
    type: string;
    target_id: Types.ObjectId;
    is_seen: boolean;
    created_at: Date;
}

export interface IConversation {
    type: 'direct' | 'group';
    name?: string | null;
    members: Types.ObjectId[];
}
export interface IMessage {
    text?: string | null;
    conversationId: Types.ObjectId;
    senderId: Types.ObjectId;
    attachments?: string[];
}
export type ILogin = z.infer<typeof loginSchema>;
export type ISignup = z.infer<typeof signupSchema>;
export type IUpdateProfile = z.infer<typeof updateProfileSchema>;
export type IResetPassword = z.infer<typeof resetPasswordSchema>;