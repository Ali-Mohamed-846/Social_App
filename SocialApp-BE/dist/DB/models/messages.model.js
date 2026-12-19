import mongoose from "mongoose";
const messageSchema = new mongoose.Schema({
    text: String,
    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Conversations',
        required: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users',
        required: true
    },
    attachments: [String],
});
export const MessagesModel = mongoose.model('Messages', messageSchema);
