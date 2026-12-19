import mongoose, { Schema, model } from "mongoose";
const postSchema = new Schema({
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    caption: String,
    image: String
});
export const Post = mongoose.model("Post", postSchema);
