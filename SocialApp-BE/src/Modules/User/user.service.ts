import { BadRequestException, ConflictException, NotFoundException } from "../../common/Utils/Errors/exception.error.js";
import FollowRequestRepository from "../../DB/Repositories/follow-request.repository.js";
import FollowRepository from "../../DB/Repositories/follow.repository.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import { Types } from "mongoose";
import type { UpdateProfileBody } from "./user.dto.js";
import FileService from "../../common/Services/file.service.js";
import type { IUser } from "../../common/Types/interfaces.types.js";
import NotificationService from "../../common/Services/notification.service.js";


class UserService {
 private  followRepo = new FollowRepository()
private  followRequestRepo = new FollowRequestRepository()
 private userRepo = new UserRepository()
private fileService = new FileService()
private notificationService = new NotificationService()

    getProfile = async (userId: Types.ObjectId) => {

        const user = await this.userRepo.findDocumentById(userId);

        if (!user) {
            throw new NotFoundException("User not found",null, "NOT_FOUND_USER");
        }

        return user;
    };

      updateProfile = async ( userId: Types.ObjectId, data: UpdateProfileBody) => {

        const user = await this.userRepo.updateDocument(userId, { $set: data } );

        if (!user) {

            throw new NotFoundException("User not found",null, "NOT_FOUND_USER");
        }

        return user;
    };

updatePrivacy = async (
    userId: Types.ObjectId | string,
    isPrivate: boolean
) => {

    if (!Types.ObjectId.isValid(userId)) {
        throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
    }

    const user = await this.userRepo.findOneAndUpdateDocument(
        { _id: userId },
        {
            $set: { isPrivate }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!user) {
        throw new NotFoundException("User not found",null, "NOT_FOUND_USER");
    }

    return {message: "Privacy settings updated successfully", isPrivate: user.isPrivate};
};

getPrivacy = async (userId: Types.ObjectId | string) => {

    if (!Types.ObjectId.isValid(userId)) {
        throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
    }

    const user = await this.userRepo.findDocumentById(
        new Types.ObjectId(userId)
    );

    if (!user) {
        throw new NotFoundException("User not found",null, "NOT_FOUND_USER");
    }

    return {
        isPrivate: user.isPrivate
    };
};

  followUser = async (senderId: string, receiverId: string) => {

        if ( !Types.ObjectId.isValid(senderId) ||!Types.ObjectId.isValid(receiverId)) {

            throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
        }

        if (senderId === receiverId) {
            throw new BadRequestException("You cannot follow yourself");
        }

        const receiver = await this.userRepo.findDocumentById(
            new Types.ObjectId(receiverId)
        );

        if (!receiver) {
            throw new NotFoundException("User not found");
        }

        const existingFollow = await this.followRepo.findOneDocument({

           follower: new Types.ObjectId(senderId),  following: new Types.ObjectId(receiverId)
        });

        if (existingFollow) {
            throw new ConflictException("Already following this user");
        }

        // Private Account
        if (receiver.isPrivate) {

            const existingRequest = await this.followRequestRepo.findOneDocument({
                sender: new Types.ObjectId(senderId),receiver: new Types.ObjectId(receiverId),status: "pending"
            });

            if (existingRequest) {
                throw new ConflictException("Request already sent");
            }

         const result = await this.followRequestRepo.createDocument({
                sender: new Types.ObjectId(senderId),receiver: new Types.ObjectId(receiverId),status: "pending"
            });
  return {
        message: "Follow request sent successfully",
        data: result,
        statusCode: 201
    };

        }

        // Public Account
        const result  = await this.followRepo.createDocument({
            follower: new Types.ObjectId(senderId),following: new Types.ObjectId(receiverId)
        });
         return {
        message: "Follow done successfully",
        data: result,
        statusCode: 201
    };
    };

    handleFollowRequest = async (  requestId: string, receiverId: string, action: "accepted" | "rejected") => {

        if (!Types.ObjectId.isValid(requestId) || !Types.ObjectId.isValid(receiverId)) {

            throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
        }

        if (action !== "accepted" && action !== "rejected") {
            throw new BadRequestException("Invalid Action",  null, "ACTION_INVALID");
        }

        const request = await this.followRequestRepo.findOneDocument({
            _id: new Types.ObjectId(requestId),
            receiver: new Types.ObjectId(receiverId),
            status: "pending"
        });

        if (!request) {
            throw new NotFoundException("Follow Request not found",null, "NOT_FOUND_FOLLOW_REQUEST");
        }


        if (action === "rejected") {

            await this.followRequestRepo.findOneAndDeleteDocument({ _id: request._id});

            return { message: "Follow request rejected successfully"};
        }

        const existingFollow = await this.followRepo.findOneDocument({follower: request.sender,following: request.receiver});

        if (!existingFollow) {

            await this.followRepo.createDocument({ follower: request.sender, following: request.receiver});
        }

        await this.followRequestRepo.findOneAndDeleteDocument({ _id: request._id});

        return { message: "Follow request accepted successfully"};
    };

    cancelFollowRequest = async ( requestId: string, senderId: string) => {

        if ( !Types.ObjectId.isValid(requestId) || !Types.ObjectId.isValid(senderId) ) {

            throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
        }

        const request = await this.followRequestRepo.findOneAndDeleteDocument(
            {_id: new Types.ObjectId(requestId),
            sender: new Types.ObjectId(senderId),
            status: "pending"
        });

        if (!request) {
            throw new NotFoundException("Follow Request not found",null, "NOT_FOUND_FOLLOW_REQUEST");
        }

        return {
            message: "Follow request cancelled successfully"
        };
    };

    unfollowUser = async ( followerId: string, followingId: string) => {

        if ( !Types.ObjectId.isValid(followerId) || !Types.ObjectId.isValid(followingId) ) {

            throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
        }

        const follow = await this.followRepo.findOneAndDeleteDocument({
            follower: new Types.ObjectId(followerId),following: new Types.ObjectId(followingId)
        });

        if (!follow) {
            throw new NotFoundException("Follow not found",null, "NOT_FOUND_FOLLOW");
        }

        return { message: "Unfollowed successfully"};
    };

    getReceivedRequests = async (userId: string) => {

        if (!Types.ObjectId.isValid(userId)) {
            throw new BadRequestException("");
        }

        return await this.followRequestRepo.findDocuments({ receiver: new Types.ObjectId(userId), status: "pending"});
    };

    getSentRequests = async (userId: string) => {

        if (!Types.ObjectId.isValid(userId)) {

            throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
        }

        return await this.followRequestRepo.findDocuments({ sender: new Types.ObjectId(userId), status: "pending"});};

    getFollowers = async (userId: string) => {

        if (!Types.ObjectId.isValid(userId)) {
            throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
        }

      const followers = await this.followRepo.findDocuments( { following: new Types.ObjectId(userId) },null, { populate: { path: "follower", select: "firstName lastName profilePicture" } }
);

        return {count: followers.length,followers};
    };

   getFollowing = async (userId: string) => {
    if (!Types.ObjectId.isValid(userId)) {
        throw new BadRequestException("Invalid ID", null, "ID_INVALID");
    }

    const following = await this.followRepo.findDocuments(
        { follower: new Types.ObjectId(userId) },
        null,
        { populate: { path: "following", select: "firstName lastName profilePicture" } }
    );

    return { count: following.length, following };
};

searchUsers = async (userId: Types.ObjectId, search: string) => {
  if (!search.trim()) return [];

    const users = await this.userRepo.findDocuments({
            _id: { $ne: userId },
            $or: [
                { firstName: { $regex: search, $options: "i" } },
                { lastName: { $regex: search, $options: "i" } },
                { fullName: { $regex: search, $options: "i" } }
            ]}, "-password -googleSub", { limit: 15 }
    );

    return users;
};

getSuggestions = async (userId: Types.ObjectId) => {

    const following = await this.followRepo.findDocuments(
        { follower: userId },
        { following: 1 }
    );

    const excludedUsers = [
        userId,
        ...following.map(follower => follower.following)
    ];

    return this.userRepo.findDocuments(
        {
            _id: { $nin: excludedUsers }
        },
        { password: 0, googleSub: 0 },
        { limit: 10 }
    );
};

async uploadProfilePicture(file:Express.Multer.File,user:IUser){
    const {url,key} = await  this.fileService.uploadFile(file , 'profiles')
await this.userRepo.updateDocument(user._id ,  {profilePicture: key})
    return {url,key}
}
listAllUsers(){
    return this.userRepo.findDocuments()
}


saveFcmToken(id:Types.ObjectId , fcmToken:string){
    return this.userRepo.updateDocument(id, {fcmToken})
    
}
sendNotification(fcmToken: string, title: string, body: string) {
  return this.notificationService.sendToDevice({ token: fcmToken, data: { title, body } })
}
}

export default new UserService();