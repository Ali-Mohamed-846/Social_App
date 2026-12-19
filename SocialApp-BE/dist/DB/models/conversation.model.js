import mongoose, { Types } from "mongoose";
const conversationSchema = new mongoose.Schema({
    type: {
        type: String,
        default: 'direct',
        enum: ['direct', 'group']
    },
    name: String,
    members: [{ type: Types.ObjectId, ref: 'User' }],
});
export const conversationModel = mongoose.model('Conversations', conversationSchema);
