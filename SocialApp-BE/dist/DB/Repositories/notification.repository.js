import BaseRepository from "../../DB/Repositories/base.repository.js";
import NotificationModel from "../models/notifications.model.js";
export default class NotificationRepository extends BaseRepository {
    constructor() {
        super(NotificationModel);
    }
}
