
import type { IComments } from "../../common/Types/interfaces.types.js";
import mongoose, { Schema, Types } from "mongoose";

const commentSchema = new Schema<IComments>({
    postId: {
        type: Types.ObjectId,
        ref: "Post",
        required: true
    },
    createdBy: {
        type: Types.ObjectId,
        ref: "User",
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    parentId: {
        type: Types.ObjectId,
        ref: "Comments",
        default: null
    }

}, {
    timestamps: true
});

commentSchema.virtual("replies", {
    ref: "Comments",
    localField: "_id",
    foreignField: "parentId"
});

commentSchema.set("toJSON", { virtuals: true });
commentSchema.set("toObject", { virtuals: true });

const Comments = mongoose.model<IComments>("Comments", commentSchema);

export default Comments;
