import mongoose, { Schema, model } from "mongoose";
import type { IPosts } from "../../common/Types/interfaces.types.js";


const postSchema = new Schema<IPosts>(
    {
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        caption:String,
        image: String
    }

);

export const Post = mongoose.model<IPosts>("Post", postSchema);
