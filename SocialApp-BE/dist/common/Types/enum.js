export var genderEnum;
(function (genderEnum) {
    genderEnum["MALE"] = "male";
    genderEnum["FEMALE"] = "female";
})(genderEnum || (genderEnum = {}));
export var roleEnum;
(function (roleEnum) {
    roleEnum["USER"] = "user";
    roleEnum["ADMIN"] = "admin";
    roleEnum["SUPER_ADMIN"] = "super_admin";
})(roleEnum || (roleEnum = {}));
export var tokenTypeEnum;
(function (tokenTypeEnum) {
    tokenTypeEnum["ACCESS_TOKEN"] = "access_token";
    tokenTypeEnum["REFRESH_TOKEN"] = "refresh_token";
})(tokenTypeEnum || (tokenTypeEnum = {}));
export var requestStatusEnum;
(function (requestStatusEnum) {
    requestStatusEnum["ACCEPTED"] = "accepted";
    requestStatusEnum["REECTED"] = "rejected";
    requestStatusEnum["PEDING"] = "pending";
})(requestStatusEnum || (requestStatusEnum = {}));
export var providersEnum;
(function (providersEnum) {
    providersEnum["SYSTEM"] = "System";
    providersEnum["GOOGLE"] = "GOOGLE";
})(providersEnum || (providersEnum = {}));
export const emailOtpExpiration = 300;
export const attemptsBlockedTime = 300;
export const allowedExtension = {
    image: ["png", "jpeg"],
    video: ["mp4"],
    applicatio: ["xlsx", "pdf"],
};
