import { Router } from 'express';
import { responseFormatter } from '../../Middlewares/response-formatter.middleware.js';
import { validation } from "../../Middlewares/validation.middleware.js";
import { updateProfile } from ".././Auth/auth.validation.js";
import userService from '../User/user.service.js';
import { multerUpload } from '../../Middlewares/multer.middleware.js';
import { authenticate } from '../../Middlewares/authentication.middleware.js';
const userController = Router();
userController.get("/profile", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.getProfile(user._id);
    return {
        message: "Profile ",
        data: result,
        statusCode: 200
    };
}));
userController.patch("/profile-update", authenticate, validation(updateProfile), responseFormatter(async (req) => {
    const body = req.validate.body;
    const result = await userService.updateProfile(req.authUser._id, body);
    return {
        message: "Profile updated successfully",
        data: result,
        statusCode: 200
    };
}));
userController.get("/know-privacy", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.getPrivacy(user._id);
    return {
        message: "Privacy",
        data: result,
        statusCode: 200
    };
}));
userController.patch("/update-privacy", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.updatePrivacy(user._id, req.body.isPrivate);
    return {
        message: result.message,
        data: { isPrivate: result.isPrivate },
        statusCode: 200
    };
}));
userController.get("/search", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.searchUsers(user._id, String(req.query.search || ""));
    return {
        message: "Users",
        data: result,
        metadata: { count: result.length },
        statusCode: 200
    };
}));
userController.get("/suggestions", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.getSuggestions(user._id);
    return {
        message: "Suggestions Users",
        data: result,
        statusCode: 200
    };
}));
userController.get("/follow-requests-received", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.getReceivedRequests(String(user._id));
    return {
        message: "Received requests ",
        data: result,
        statusCode: 200
    };
}));
userController.get("/follow-requests-sent", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.getSentRequests(String(user._id));
    return {
        message: "Sent requests ",
        data: result,
        statusCode: 200
    };
}));
userController.patch("/follow-requests/:requestId", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.handleFollowRequest(String(req.params.requestId), String(user._id), req.body.action);
    return {
        message: result.message,
        statusCode: 200
    };
}));
userController.delete("/cancel-follow-request/:requestId", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.cancelFollowRequest(String(req.params.requestId), String(user._id));
    return {
        message: result.message,
        statusCode: 200
    };
}));
userController.get("/followers{/:userId}", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const userId = req.params.userId
        ? String(req.params.userId)
        : String(user._id);
    const result = await userService.getFollowers(userId);
    return {
        message: "The Followers Users",
        data: result.followers,
        metadata: { count: result.count },
        statusCode: 200
    };
}));
userController.get("/following{/:userId}", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const userId = req.params.userId
        ? String(req.params.userId)
        : String(user._id);
    const result = await userService.getFollowing(userId);
    return {
        message: "The Following Users",
        data: result.following,
        metadata: { count: result.count },
        statusCode: 200
    };
}));
userController.post("/follow/:userId", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.followUser(String(user._id), String(req.params.userId));
    return result;
}));
userController.delete("/unfollow/:userId", authenticate, responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.unfollowUser(String(user._id), String(req.params.userId));
    return {
        message: result.message,
        statusCode: 200
    };
}));
userController.patch("/upload-profile", authenticate, multerUpload.single("profile"), responseFormatter(async (req) => {
    const user = req.authUser;
    const result = await userService.uploadProfilePicture(req.file, user);
    return {
        message: "Uploaded file successfully",
        data: result,
        statusCode: 201
    };
}));
userController.get("/list", authenticate, responseFormatter(async (req) => {
    const result = await userService.listAllUsers();
    return {
        message: "Uses Fetched successfully",
        data: result,
        statusCode: 200
    };
}));
userController.post("/save-token", authenticate, responseFormatter(async (req) => {
    const { fcmToken } = req.body;
    const user = req.authUser;
    const result = await userService.saveFcmToken(user._id, String(fcmToken));
    return {
        message: "FCM Token saved successfully",
        data: result,
        statusCode: 201
    };
}));
userController.post('/send-notification', authenticate, responseFormatter(async (req, res) => {
    const user = req.authUser;
    const { title, body } = req.body;
    const result = await userService.sendNotification(user.fcmToken, title, body);
    return { message: 'Notification sent Successfully' };
}));
export default userController;
