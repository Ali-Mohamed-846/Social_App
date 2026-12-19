import { Schema, model, Types, Document } from "mongoose";
const followRequestSchema = new Schema({
    sender: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    receiver: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "accepted", "rejected"],
        default: "pending"
    }
}, { timestamps: true });
followRequestSchema.index({ sender: 1, receiver: 1 }, {
    unique: true,
    partialFilterExpression: {
        status: "pending"
    }
});
export const FollowRequest = model("FollowRequest", followRequestSchema);
