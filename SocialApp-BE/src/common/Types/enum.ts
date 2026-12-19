export enum genderEnum {
  MALE = "male",
    FEMALE = "female"
}
export enum roleEnum {
USER = "user",
    ADMIN = "admin",
    SUPER_ADMIN = "super_admin"
}

export enum tokenTypeEnum {
    ACCESS_TOKEN = 'access_token',
    REFRESH_TOKEN = 'refresh_token'
}
export enum requestStatusEnum {
    ACCEPTED ='accepted',
    REECTED ='rejected',
    PEDING  = 'pending'

}
export enum providersEnum  {
   SYSTEM = 'System',
    GOOGLE = 'GOOGLE'
}
export const emailOtpExpiration = 300
export const attemptsBlockedTime = 300

export const allowedExtension  ={
    image : ["png", "jpeg"],
   video : ["mp4"],
    applicatio : ["xlsx", "pdf"],
};