import mongoose from "mongoose";
import { genderEnum, providersEnum, roleEnum } from "../../common/Types/enum.js";
import SecurityService from "../../common/Services/security.service.js";
const securityService = new SecurityService();
const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        require: true,
        minLength: [3, 'First name must be at least 3 characters long'],
        maxLength: [30, 'First name must be at most 30 characters long'],
        lowercase: true,
        trim: true
    }, lastName: {
        type: String,
        require: true,
        minLength: [3, 'Last name must be at least 3 characters long'],
        maxLength: [30, 'Last name must be at most 30 characters long'],
        uppercase: true,
        trim: true
    },
    email: {
        type: String,
        require: true,
        index: { name: 'idx_email_unique', unique: true }
    },
    password: {
        type: String,
        require: true
    },
    gender: {
        type: String,
        enum: genderEnum,
        default: genderEnum.MALE
    },
    age: {
        type: Number,
        min: [18, 'Age must be at least 18'],
        max: [100, 'Age must be at most 100'],
    },
    phoneNumber: String,
    profilePicture: String,
    role: {
        type: String,
        enum: roleEnum,
        default: roleEnum.USER
    },
    googleSub: {
        type: String,
        index: {
            name: "idx_google_sun_unique",
            unique: true
        }
    },
    provider: {
        type: String,
        enum: providersEnum,
        default: providersEnum.SYSTEM
    }, isEmailVerified: {
        type: Boolean,
        default: false
    }, isTwoStepVerification: {
        type: Boolean,
        default: false
    },
    isPrivate: {
        type: Boolean,
        default: false
    },
    fcmToken: String
}, {
    virtuals: {
        fullName: {
            get() {
                return `${this.firstName}_${this.lastName}`;
            }
        }
    },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    timestamps: true
});
userSchema.pre('save', async function () {
    const isPasswordModified = this.isModified('password');
    const isPhoneNumberModified = this.isModified('phoneNumber');
    if (isPasswordModified)
        this.password = await securityService.hash(this.password);
    if (isPhoneNumberModified && this.phoneNumber)
        this.phoneNumber = securityService.encrypt(this.phoneNumber);
});
userSchema.post(['findOne', 'find'], function (result) {
    if (result) {
        if (Array.isArray(result)) {
            result.forEach((doc) => {
                if (doc.phoneNumber) {
                    doc.phoneNumber = securityService.decrypt(doc.phoneNumber);
                }
            });
        }
        else {
            if (result.phoneNumber) {
                result.phoneNumber = securityService.decrypt(result.phoneNumber);
            }
        }
    }
});
const User = mongoose.model('User', userSchema);
export default User;
