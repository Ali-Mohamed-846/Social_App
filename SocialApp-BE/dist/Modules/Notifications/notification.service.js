import { Types } from "mongoose";
import NotificationRepository from "../../DB/Repositories/notification.repository.js";
import { NotFoundException } from "../../common/Utils/Errors/exception.error.js";
class NotificationService {
    notificationRepo = new NotificationRepository();
    createNotification = async (recipient_id, sender_id, type, target_id) => {
        if (recipient_id.toString() === sender_id.toString()) {
            return null;
        }
        const notification = await this.notificationRepo.createDocument({ recipient_id, sender_id, type, target_id, is_seen: false });
        return notification;
    };
    getNotifications = async (userId) => {
        const notifications = await this.notificationRepo.findDocuments({ recipient_id: userId }, null, { sort: { created_at: -1 } });
        const unseenCount = await this.notificationRepo.countDocuments({
            recipient_id: userId,
            is_seen: false
        });
        return {
            notifications,
            unseenCount
        };
    };
    markAsSeen = async (notificationId, userId) => {
        const notification = await this.notificationRepo.findOneAndUpdateDocument({
            _id: notificationId,
            recipient_id: userId
        }, {
            $set: { is_seen: true }
        }, { new: true });
        if (!notification) {
            throw new NotFoundException("Notification not found", null, "NOT_FOUND_NOTIFICATION");
        }
        return notification;
    };
    markAllAsSeen = async (userId) => {
        const result = await this.notificationRepo.updateManyDocuments({ recipient_id: userId, is_seen: false }, { $set: { is_seen: true } });
        return {
            modifiedCount: result.modifiedCount
        };
    };
    deleteNotification = async (notificationId, userId) => {
        const notification = await this.notificationRepo.findOneAndDeleteDocument({
            _id: notificationId,
            recipient_id: userId
        });
        if (!notification) {
            throw new NotFoundException("Notification not found", null, "NOT_FOUND_NOTIFICATION");
        }
        return notification;
    };
    deleteByTargetIds = async (targetIds) => {
        if (!targetIds.length) {
            return { deletedCount: 0 };
        }
        const result = await this.notificationRepo.deleteManyDocuments({
            target_id: { $in: targetIds }
        });
        return {
            deletedCount: result.deletedCount
        };
    };
}
export default new NotificationService;
