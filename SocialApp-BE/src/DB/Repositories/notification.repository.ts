import BaseRepository from "../../DB/Repositories/base.repository.js";
import type { INotification } from "../../common/Types/interfaces.types.js";
import NotificationModel from "../models/notifications.model.js";

export default class NotificationRepository extends BaseRepository<INotification> {
    constructor() {
        super(NotificationModel);
    }
}