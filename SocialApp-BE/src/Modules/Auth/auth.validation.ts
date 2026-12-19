
import { z } from "zod";
import { genderEnum, providersEnum, roleEnum } from "../../common/Types/enum.js";

// Login
export const loginSchema = z.strictObject({
    email: z.email({ error: "please provide valid email format" }),
    password: z.string()
});

export const login = z.object({
    body: loginSchema,
    query: z.strictObject({
        lang: z.enum(["en", "ar"]).default("en")
    })
});

// Signup
export const signupSchema = z.strictObject({
    firstName: z.string()
        .trim()
        .min(3, { error: "First name must be at least 3 characters long" })
        .max(30, { error: "First name must be at most 30 characters long" })
        .toLowerCase(),

    lastName: z.string()
        .trim()
        .min(3, { error: "Last name must be at least 3 characters long" })
        .max(30, { error: "Last name must be at most 30 characters long" })
        .toUpperCase(),

    email: z.email({ error: "please provide valid email format" }),

    password: z.string().regex(
        /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
        { error: "password must be at least 8 characters and includes at least one digit, one lowercase and one uppercase" }
    ),

    confirmPassword: z.string(),

    gender: z.enum(genderEnum).default(genderEnum.MALE),

    age: z.number()
        .min(18, { error: "Age must be at least 18" })
        .max(100, { error: "Age must be at most 100" })
        .optional(),

    phoneNumber: z.string().optional(),

    profilePicture: z.string().optional()
}).refine((data) => {
    return data.password === data.confirmPassword;
}, {
    message: "password and confirmPassword mismatch",
    path: ["confirmPassword"]
});

export const signup = z.object({
    body: signupSchema
});

// Update Profile
export const updateProfileSchema = z.strictObject({
    firstName: z.string()
        .trim()
        .min(3)
        .max(30)
        .toLowerCase()
        .optional(),

    lastName: z.string()
        .trim()
        .min(3)
        .max(30)
        .toUpperCase()
        .optional(),

    gender: z.enum(genderEnum).optional(),

    age: z.number()
        .min(18)
        .max(100)
        .optional(),

    phoneNumber: z.string().optional(),

    profilePicture: z.string().optional(),

    isPrivate: z.boolean().optional()
});

export const updateProfile = z.object({
    body: updateProfileSchema
});

// Reset Password
export const resetPasswordSchema = z.strictObject({
    email: z.email({ error: "please provide valid email format" }),
    otp: z.string(),
    newPassword: signupSchema.shape.password
});

export const resetPassword = z.object({
    body: resetPasswordSchema
});

