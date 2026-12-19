import type { genderEnum } from "../../common/Types/enum.js"
import type { signupSchema } from "./auth.validation.js";
import type { z } from "zod";
export type signUpBody = z.infer<typeof signupSchema>;