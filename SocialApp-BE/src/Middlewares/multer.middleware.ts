import multer from "multer";
import type { Request } from "express"
import fs from "node:fs"; 
import crypto from "node:crypto"; 
import { allowedExtension } from "../common/Types/enum.js";
import { BadRequestException } from "../common/Utils/Errors/exception.error.js";
  
const storage = multer.diskStorage({

filename: function (req, file, cb) {
    const uniqueSuffix = crypto.randomBytes(5).toString('hex') + '-' + Date.now();
    cb(null, `${uniqueSuffix}___${file.originalname}`);
}
})

const fileFilter = (req:Request, file:Express.Multer.File, cb:Function) => {
    const [fileType, inputFileExtension] = file.mimetype.split("/");
    const fileTypeInput = fileType as keyof typeof allowedExtension
    const fileExtensions = allowedExtension[fileTypeInput];

    if (fileExtensions && fileExtensions.includes(inputFileExtension)) {
        cb(null, true);
    } else {
        cb(new BadRequestException("Invalid file extension"), false);
    }
};


 export const multerUpload = multer({fileFilter,storage})
