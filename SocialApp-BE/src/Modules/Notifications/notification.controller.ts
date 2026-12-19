
import { Router, type Request } from 'express';
import { Types } from 'mongoose';
import { responseFormatter } from '../../Middlewares/response-formatter.middleware.js';
import type { IAuthRequest } from '../../common/Types/interfaces.types.js';
import { authenticate } from '../../Middlewares/authentication.middleware.js';
import { BadRequestException } from '../../common/Utils/Errors/exception.error.js';
import NotificationService from './notification.service.js';

const notificationsController = Router();



notificationsController.get('/all-notifications', authenticate, responseFormatter(async (req: Request) => {

    const user = (req as IAuthRequest).authUser;

    const result = await NotificationService.getNotifications(user._id);

    return {
        message: "Notifications fetched successfully",
        data: result,
        statusCode: 200
    };
}));



notificationsController.patch('/seen/:notificationId', authenticate, responseFormatter(async (req: Request) => {

    const notificationId = req.params.notificationId as string;

    if (!Types.ObjectId.isValid(notificationId)) {
        throw new BadRequestException("Invalid Notification ID", null, "ID_INVALID");
    }

    const user = (req as IAuthRequest).authUser;

    const result = await NotificationService.markAsSeen(
        new Types.ObjectId(notificationId),
        user._id
    );

    return {
        message: "Notification marked as seen",
        data: result,
        statusCode: 200
    };
}));



notificationsController.patch('/seen-all', authenticate, responseFormatter(async (req: Request) => {

    const user = (req as IAuthRequest).authUser;

    const result = await NotificationService.markAllAsSeen(user._id);

    return {
        message: "All notifications marked as seen",
        data: result,
        statusCode: 200
    };
}));



notificationsController.delete('/delete/:notificationId', authenticate, responseFormatter(async (req: Request) => {

    const notificationId = req.params.notificationId as string;

    if (!Types.ObjectId.isValid(notificationId)) {
        throw new BadRequestException("Invalid Notification ID", null, "ID_INVALID");
    }

    const user = (req as IAuthRequest).authUser;

    const result = await NotificationService.deleteNotification(
        new Types.ObjectId(notificationId),
        user._id
    );

    return {
        message: "Notification deleted successfully",
        data: result,
        statusCode: 200
    };
}));


export default notificationsController;
