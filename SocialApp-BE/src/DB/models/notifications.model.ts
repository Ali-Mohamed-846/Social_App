import { Schema, model, Types } from "mongoose";
import type { INotification } from "../../common/Types/interfaces.types.js";


const notificationSchema = new Schema<INotification>({
    recipient_id: {
        type: Types.ObjectId,
        ref: "User",
        required: true
    },

    sender_id: {
        type: Types.ObjectId,
        ref: "User",
        required: true
    },

    type: {
        type: String,
        required: true
    },

    target_id: {
        type: Types.ObjectId,
        required: true
    },

 is_seen: {
    type: Boolean,
    default: false
},

    created_at: {
        type: Date,
        default: Date.now
    }
});

const NotificationModel = model<INotification>("Notification", notificationSchema);

export default NotificationModel;